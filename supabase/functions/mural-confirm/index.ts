// 도심당 벽화 칸(DSD-)과 텃밭매니저(DSM-) 결제 승인 (Supabase Edge Function: mural-confirm)
// - 결제 비밀키(TOSS_SECRET_KEY)는 Supabase 함수 Secrets에만 넣어요. 사이트 코드에는 절대 넣지 않아요.
// - 브라우저가 아니라 이 함수에서 토스페이먼츠 승인 API를 호출하고, 금액이 맞을 때만 칸을 '구매 완료'로 바꿔요.
// - 테스트 결제(test:true)는 관리자로 로그인한 사람만 쓸 수 있어요. ALLOW_TEST_PAYMENT=false 로 끌 수 있어요.
// - 함수 설정에서 "Verify JWT"는 끄고 배포해요 (사이트는 publishable key를 쓰기 때문).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "METHOD" }, 405);
  try {
    const { orderId, paymentKey, amount, test } = await req.json();
    const mgr = typeof orderId === "string" && /^DSM-\d{6}-[0-9A-F]{12}$/.test(orderId);
    if (!mgr && (typeof orderId !== "string" || !/^DSD-\d{6}-[0-9A-F]{8}$/.test(orderId))) return json({ error: "BAD_ORDER" }, 400);

    let svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    if (!svc) { try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); svc = k.default || Object.values(k)[0] || ""; } catch (_e) { /* */ } }
    const db = createClient(Deno.env.get("SUPABASE_URL")!, svc, {
      auth: { persistSession: false },
    });
    // 텃밭매니저 평생 이용권: 금액 확인 → 토스 승인 → 이용권 표시
    if (mgr) {
      const { data: m } = await db.from("manager_orders").select("*").eq("order_no", orderId).maybeSingle();
      if (!m) return json({ error: "NO_ORDER" }, 404);
      if (m.status === "paid" || m.status === "test") return json({ ok: true, already: true, order_no: m.order_no, test: m.status === "test" });
      if (m.status !== "pending") return json({ error: "ORDER_" + String(m.status).toUpperCase() }, 409);
      if (Number(amount) !== m.amount) return json({ error: "AMOUNT_MISMATCH" }, 400);
      const sk = Deno.env.get("TOSS_SECRET_KEY");
      if (!sk) return json({ error: "PG_NOT_READY" }, 503);
      if (typeof paymentKey !== "string" || !paymentKey) return json({ error: "BAD_KEY" }, 400);
      const r = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
        method: "POST",
        headers: { Authorization: "Basic " + btoa(sk + ":"), "Content-Type": "application/json", "Idempotency-Key": orderId },
        body: JSON.stringify({ paymentKey, orderId, amount: m.amount }),
      });
      const t = await r.json();
      if (!r.ok || t.status !== "DONE" || Number(t.totalAmount) !== m.amount) return json({ error: "PAYMENT_FAILED", code: t.code || null }, 402);
      const isT = sk.startsWith("test_");
      const { data: done, error: e } = await db.rpc("manager_mark_paid", { p_order: orderId, p_key: paymentKey, p_test: isT });
      if (e || !done) return json({ error: "MARK_FAILED" }, 500);
      return json({ ok: true, order_no: orderId, test: isT });
    }
    const { data: o } = await db.from("mural_orders").select("*").eq("order_no", orderId).maybeSingle();
    if (!o) return json({ error: "NO_ORDER" }, 404);
    if (o.status === "paid" || o.status === "test") return json({ ok: true, already: true, order_no: o.order_no, cells: o.cells });
    if (o.status !== "pending") return json({ error: "ORDER_" + String(o.status).toUpperCase() }, 409);
    if (Number(amount) !== o.amount) return json({ error: "AMOUNT_MISMATCH" }, 400);

    // 잠금이 아직 살아 있는지 확인하고 5분 연장
    const { data: held, error: he } = await db.rpc("mural_extend_hold", { p_order: orderId });
    if (he || !held) return json({ error: "HOLD_EXPIRED" }, 409);

    let key = "";
    let isTest = false;
    if (test) {
      if (Deno.env.get("ALLOW_TEST_PAYMENT") === "false") return json({ error: "TEST_DISABLED" }, 403);
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await db.auth.getUser(token);
      const email = u?.user?.email?.toLowerCase() || "";
      const { data: ad } = email
        ? await db.from("dsd_admins").select("email").eq("email", email).maybeSingle()
        : { data: null };
      if (!ad) return json({ error: "TEST_ADMIN_ONLY" }, 403);
      isTest = true;
      key = "TEST-" + crypto.randomUUID();
    } else {
      const secret = Deno.env.get("TOSS_SECRET_KEY");
      if (!secret) return json({ error: "PG_NOT_READY" }, 503);
      if (typeof paymentKey !== "string" || !paymentKey) return json({ error: "BAD_KEY" }, 400);
      const r = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
        method: "POST",
        headers: { Authorization: "Basic " + btoa(secret + ":"), "Content-Type": "application/json" },
        body: JSON.stringify({ paymentKey, orderId, amount: o.amount }),
      });
      const t = await r.json();
      if (!r.ok || t.status !== "DONE" || Number(t.totalAmount) !== o.amount) {
        return json({ error: "PAYMENT_FAILED", code: t.code || null }, 402);
      }
      key = paymentKey;
      // 토스 테스트 키(test_sk_)로 승인된 결제는 실제 돈이 오가지 않으므로 '테스트' 주문으로 기록해요
      if (secret.startsWith("test_")) isTest = true;
    }

    const { error: me } = await db.rpc("mural_mark_paid", { p_order: orderId, p_key: key, p_test: isTest });
    if (me) return json({ error: "MARK_FAILED" }, 500);
    return json({ ok: true, order_no: orderId, cells: o.cells, test: isTest });
  } catch (_e) {
    return json({ error: "SERVER" }, 500);
  }
});
