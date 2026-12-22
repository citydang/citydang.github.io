-- 도심당 · 텃밭매니저 평생 이용권 (3,000원)
-- Supabase → SQL Editor에 붙여 넣고 한 번 실행해요. 여러 번 실행해도 괜찮아요.
create table if not exists public.manager_orders (
  order_no text primary key,
  amount int not null,
  status text not null default 'pending' check (status in ('pending','paid','test','refunded')),
  payment_key text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz
);
alter table public.manager_orders enable row level security;
revoke all on public.manager_orders from anon, authenticated;
grant select on public.manager_orders to authenticated;
grant all on public.manager_orders to service_role;
drop policy if exists "admin read" on public.manager_orders;
create policy "admin read" on public.manager_orders for select to authenticated using (public.dsd_is_admin());

-- 같은 사람이 하루에 여러 번 부르는 것을 막아요 (방문 통계와 같은 하루짜리 해시를 써요)
create or replace function public.manager_guard(p_kind text, p_max int) returns void
language plpgsql security definer set search_path = public as $$
declare w text := dsd_who(); c int; d date := (now() at time zone 'Asia/Seoul')::date;
begin
  delete from guard_counts g where g.day < d;
  insert into guard_counts as g (who, kind, day, n) values (w, p_kind, d, 1)
    on conflict (who, kind, day) do update set n = g.n + 1 returning g.n into c;
  if c > p_max then raise exception 'SLOW_DOWN'; end if;
end $$;
revoke all on function public.manager_guard(text, int) from public, anon, authenticated;

-- 주문 만들기: 가격은 여기에서만 정해요
create or replace function public.manager_order() returns table(order_no text, amount int)
language plpgsql security definer set search_path = public as $$
declare o text;
begin
  perform manager_guard('mgr_order', 20);
  delete from manager_orders m where m.status = 'pending' and m.created_at < now() - interval '2 days';
  o := 'DSM-' || to_char(now() at time zone 'Asia/Seoul', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  insert into manager_orders(order_no, amount) values (o, 3000);
  return query select o, 3000;
end $$;
revoke all on function public.manager_order() from public;
grant execute on function public.manager_order() to anon, authenticated;

-- 이용권 확인: 'paid' · 'test' · 'none' 만 알려 줘요
create or replace function public.manager_find(p_order text) returns text
language plpgsql security definer set search_path = public as $$
declare s text;
begin
  if p_order is null or p_order !~ '^DSM-\d{6}-[0-9A-F]{12}$' then return 'none'; end if;
  perform manager_guard('mgr_find', 60);
  select m.status into s from manager_orders m where m.order_no = p_order;
  return case when s in ('paid','test') then s else 'none' end;
end $$;
revoke all on function public.manager_find(text) from public;
grant execute on function public.manager_find(text) to anon, authenticated;

-- 결제 완료 표시: 결제 확인 함수(mural-confirm)만 쓸 수 있어요
create or replace function public.manager_mark_paid(p_order text, p_key text, p_test boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update manager_orders set status = case when p_test then 'test' else 'paid' end, payment_key = p_key, paid_at = now()
   where order_no = p_order and status = 'pending';
  return found;
end $$;
revoke all on function public.manager_mark_paid(text, text, boolean) from public, anon, authenticated;
grant execute on function public.manager_mark_paid(text, text, boolean) to service_role;

-- 환불 표시: 관리자만. 실제 돈은 토스페이먼츠 상점관리자에서 취소해요
create or replace function public.manager_refund(p_order text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not dsd_is_admin() then raise exception 'ADMIN_ONLY'; end if;
  update manager_orders set status = 'refunded', refunded_at = now() where order_no = p_order and status in ('paid','test');
  return found;
end $$;
revoke all on function public.manager_refund(text) from public, anon;
grant execute on function public.manager_refund(text) to authenticated;
notify pgrst, 'reload schema';
