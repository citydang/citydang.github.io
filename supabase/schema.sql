-- 도심당 벽화 · 센터 후원 스키마 (Supabase SQL Editor에서 한 번 실행)
-- 여러 번 실행해도 안전하게 작성했어요.

create extension if not exists pgcrypto;

-- ── 관리자 ─────────────────────────────────────────────
create table if not exists public.dsd_admins (email text primary key);
insert into public.dsd_admins(email) values ('kimjunseob123@gmail.com') on conflict do nothing;
alter table public.dsd_admins enable row level security;

create or replace function public.dsd_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.dsd_admins
                 where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- ── 벽화 시즌 / 주문 / 칸 ──────────────────────────────
create table if not exists public.mural_seasons (
  id bigint generated always as identity primary key,
  title text not null,
  starts_on date not null,
  ends_on date not null,
  grid int not null default 30 check (grid between 5 and 60),
  image_url text not null default 'mural/season-1.png',
  price int not null default 1000 check (price > 0),
  status text not null default 'active' check (status in ('active','ended')),
  created_at timestamptz not null default now()
);

create table if not exists public.mural_orders (
  order_no text primary key,
  season_id bigint not null references public.mural_seasons(id) on delete cascade,
  cells int[] not null,
  sheep text not null,
  amount int not null,
  status text not null default 'pending' check (status in ('pending','paid','expired','canceled','test')),
  payment_key text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  paid_at timestamptz
);

-- (season_id, idx)가 기본키라서 같은 칸은 한 줄만 존재할 수 있어요 = 중복 판매 방지
create table if not exists public.mural_cells (
  season_id bigint not null references public.mural_seasons(id) on delete cascade,
  idx int not null,
  status text not null check (status in ('pending','sold')),
  sheep text,
  order_no text references public.mural_orders(order_no) on delete cascade,
  sold_at timestamptz,
  hold_until timestamptz,
  primary key (season_id, idx)
);
create index if not exists mural_cells_order on public.mural_cells(order_no);

-- ── 정산 / 센터 후원 확인 / 후원 보고 ──────────────────
create table if not exists public.mural_settlements (
  season_id bigint primary key references public.mural_seasons(id) on delete cascade,
  sold_cells int not null default 0,
  sales int not null default 0,
  donated int not null default 0,
  opex int not null default 0,
  receipt_urls text[] not null default '{}',
  note text,
  published_at timestamptz not null default now()
);

create table if not exists public.center_support (
  id bigint generated always as identity primary key,
  month text not null,              -- 예: 2026-12
  amount int not null check (amount >= 0),
  confirmed_on date not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.support_reports (
  id bigint generated always as identity primary key,
  month text not null,
  title text not null,
  body text,
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ── RLS ────────────────────────────────────────────────
alter table public.mural_seasons     enable row level security;
alter table public.mural_orders      enable row level security;
alter table public.mural_cells       enable row level security;
alter table public.mural_settlements enable row level security;
alter table public.center_support    enable row level security;
alter table public.support_reports   enable row level security;

do $$ declare t text; begin
  foreach t in array array['mural_seasons','mural_settlements','center_support','support_reports'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.dsd_is_admin()) with check (public.dsd_is_admin())', t);
  end loop;
  foreach t in array array['mural_orders','mural_cells'] loop
    execute format('drop policy if exists "admin read" on public.%I', t);
    execute format('create policy "admin read" on public.%I for select to authenticated using (public.dsd_is_admin())', t);
  end loop;
end $$;

-- 누구나 볼 수 있는 칸 상태 (주문번호·결제정보는 빼고)
create or replace view public.mural_cells_public as
  select season_id, idx,
         case when status = 'sold' then 'sold' else 'pending' end as status,
         case when status = 'sold' then sheep end as sheep,
         case when status = 'sold' then (sold_at at time zone 'Asia/Seoul')::date end as sold_on
  from public.mural_cells
  where status = 'sold' or hold_until > now();
grant select on public.mural_cells_public to anon, authenticated;

-- ── 칸 잠금 (결제 대기 10분) ───────────────────────────
create or replace function public.mural_reserve(p_season bigint, p_cells int[], p_sheep text)
returns table(order_no text, amount int, expires_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare s record; n int; o text; exp timestamptz := now() + interval '10 minutes';
begin
  select * into s from mural_seasons
   where id = p_season and status = 'active'
     and (now() at time zone 'Asia/Seoul')::date between starts_on and ends_on;
  if not found then raise exception 'SEASON_CLOSED'; end if;
  if p_sheep not in ('white','cream','gray','black') then raise exception 'BAD_SHEEP'; end if;
  select count(distinct c) into n from unnest(p_cells) c where c >= 0 and c < s.grid * s.grid;
  if n = 0 or n <> coalesce(array_length(p_cells, 1), 0) then raise exception 'BAD_CELLS'; end if;
  if n > 100 then raise exception 'TOO_MANY'; end if;

  -- 10분이 지난 잠금은 풀기
  delete from mural_cells c
   where c.season_id = p_season and c.status = 'pending' and c.hold_until < now();
  update mural_orders m set status = 'expired'
   where m.season_id = p_season and m.status = 'pending' and m.expires_at < now();

  o := 'DSD-' || to_char(now() at time zone 'Asia/Seoul', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into mural_orders(order_no, season_id, cells, sheep, amount, expires_at)
       values (o, p_season, p_cells, p_sheep, n * s.price, exp);
  begin
    insert into mural_cells(season_id, idx, status, sheep, order_no, hold_until)
    select p_season, c, 'pending', p_sheep, o, exp from unnest(p_cells) c;
  exception when unique_violation then
    raise exception 'CELL_TAKEN';
  end;
  return query select o, n * s.price, exp;
end $$;

create or replace function public.mural_release(p_order text) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from mural_cells where order_no = p_order and status = 'pending';
  update mural_orders set status = 'canceled' where order_no = p_order and status = 'pending';
end $$;

create or replace function public.mural_find_order(p_order text)
returns table(order_no text, season_id bigint, cells int[], sheep text, status text, amount int, created_at timestamptz, paid_at timestamptz)
language sql stable security definer set search_path = public as $$
  select o.order_no, o.season_id, o.cells, o.sheep, o.status, o.amount, o.created_at, o.paid_at
    from mural_orders o
   where o.order_no = upper(trim(p_order)) and o.status in ('paid','test','pending');
$$;

-- 결제 승인 직전 잠금 연장 / 결제 완료 처리 (Edge Function 전용)
create or replace function public.mural_extend_hold(p_order text) returns boolean
language plpgsql security definer set search_path = public as $$
declare o record; n int;
begin
  select * into o from mural_orders where order_no = p_order for update;
  if not found or o.status <> 'pending' then return false; end if;
  select count(*) into n from mural_cells where order_no = p_order and status = 'pending' and hold_until > now();
  if n <> array_length(o.cells, 1) then return false; end if;
  update mural_cells set hold_until = now() + interval '5 minutes' where order_no = p_order and status = 'pending';
  update mural_orders set expires_at = now() + interval '5 minutes' where order_no = p_order;
  return true;
end $$;

create or replace function public.mural_mark_paid(p_order text, p_key text, p_test boolean) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update mural_cells set status = 'sold', sold_at = now(), hold_until = null
   where order_no = p_order and status = 'pending';
  get diagnostics n = row_count;
  update mural_orders set status = case when p_test then 'test' else 'paid' end,
         payment_key = p_key, paid_at = now()
   where order_no = p_order;
  return n;
end $$;

-- 관리자: 테스트 주문 지우기
create or replace function public.mural_clear_tests() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not dsd_is_admin() then raise exception 'ADMIN_ONLY'; end if;
  delete from mural_orders where status = 'test';
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.mural_reserve(bigint, int[], text) from public;
revoke all on function public.mural_release(text) from public;
revoke all on function public.mural_find_order(text) from public;
revoke all on function public.mural_extend_hold(text) from public, anon, authenticated;
revoke all on function public.mural_mark_paid(text, text, boolean) from public, anon, authenticated;
revoke all on function public.mural_clear_tests() from public, anon;
grant execute on function public.mural_reserve(bigint, int[], text) to anon, authenticated;
grant execute on function public.mural_release(text) to anon, authenticated;
grant execute on function public.mural_find_order(text) to anon, authenticated;
grant execute on function public.mural_clear_tests() to authenticated;
grant execute on function public.mural_extend_hold(text) to service_role;
grant execute on function public.mural_mark_paid(text, text, boolean) to service_role;

-- ── 사진·영수증 저장소 (누구나 보기, 관리자만 올리기) ──
insert into storage.buckets(id, name, public) values ('dsd', 'dsd', true) on conflict (id) do nothing;
drop policy if exists "dsd admin insert" on storage.objects;
drop policy if exists "dsd admin update" on storage.objects;
drop policy if exists "dsd admin delete" on storage.objects;
create policy "dsd admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'dsd' and public.dsd_is_admin());
create policy "dsd admin update" on storage.objects for update to authenticated using (bucket_id = 'dsd' and public.dsd_is_admin());
create policy "dsd admin delete" on storage.objects for delete to authenticated using (bucket_id = 'dsd' and public.dsd_is_admin());

-- ── 첫 시즌 ────────────────────────────────────────────
insert into public.mural_seasons(title, starts_on, ends_on, grid, image_url, price)
select '성탄 벽화', date '2026-12-01', date '2026-12-31', 30, 'mural/season-1.png', 1000
where not exists (select 1 from public.mural_seasons);
-- 도심당 벽화·후원: 표 읽기/쓰기 권한 (행 단위 보안(RLS)이 실제 허용 범위를 정해요)
grant usage on schema public to anon, authenticated, service_role;
grant select on public.mural_seasons, public.mural_settlements, public.center_support, public.support_reports to anon, authenticated;
grant insert, update, delete on public.mural_seasons, public.mural_settlements, public.center_support, public.support_reports to authenticated;
grant select, update, delete on public.mural_orders, public.mural_cells to authenticated;
grant select on public.mural_cells_public to anon, authenticated;
grant all on public.mural_seasons, public.mural_orders, public.mural_cells, public.mural_settlements, public.center_support, public.support_reports to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on function public.dsd_is_admin() to anon, authenticated, service_role;
grant select on public.dsd_admins to service_role;

-- 도심당 사진관: 모두의 사진 벽 (보낸 사진은 관리자 확인 뒤에만 공개)
create table if not exists public.booth_photos (
  id bigint generated always as identity primary key,
  img text not null,
  layout text not null check (layout in ('strip','grid')),
  status text not null default 'pending' check (status in ('pending','approved')),
  token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create index if not exists booth_photos_status_idx on public.booth_photos (status, id desc);
alter table public.booth_photos enable row level security;
create policy "approved read" on public.booth_photos for select using (status = 'approved');
create policy "admin all" on public.booth_photos for all to authenticated using (public.dsd_is_admin()) with check (public.dsd_is_admin());
revoke all on public.booth_photos from anon, authenticated;
grant select (id, img, layout, status, created_at) on public.booth_photos to anon, authenticated;
grant update (status) on public.booth_photos to authenticated;
grant delete on public.booth_photos to authenticated;

create or replace function public.photo_submit(p_img text, p_layout text)
returns table (id bigint, token uuid) language plpgsql security definer set search_path = public as $$
begin
  if p_layout is null or p_layout not in ('strip','grid') then raise exception 'BAD_LAYOUT'; end if;
  if p_img is null or length(p_img) not between 2000 and 120000 or p_img !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$' then raise exception 'BAD_IMAGE'; end if;
  if (select count(*) from booth_photos b where b.status = 'pending') >= 300 then raise exception 'FULL'; end if;
  if (select count(*) from booth_photos b where b.created_at > now() - interval '10 minutes') >= 40 then raise exception 'BUSY'; end if;
  return query insert into booth_photos as b (img, layout) values (p_img, p_layout) returning b.id, b.token;
end $$;

create or replace function public.photo_remove(p_id bigint, p_token uuid)
returns void language sql security definer set search_path = public as $$
  delete from booth_photos where id = p_id and token = p_token;
$$;
revoke all on function public.photo_submit(text, text) from public;
revoke all on function public.photo_remove(bigint, uuid) from public;
grant execute on function public.photo_submit(text, text) to anon, authenticated;
grant execute on function public.photo_remove(bigint, uuid) to anon, authenticated;

-- ── 악용 방지 · 방문 통계 ───────────────────────────────
-- 접속 주소는 그대로 저장하지 않고, 비밀 값과 날짜를 섞은 해시만 하루 동안 써요
create table if not exists public.guard_salt (id boolean primary key default true check (id), salt text not null default gen_random_uuid()::text);
insert into public.guard_salt default values on conflict do nothing;
create table if not exists public.guard_holds (who text not null, order_no text not null, at timestamptz not null default now());
create index if not exists guard_holds_idx on public.guard_holds (who, at);
create table if not exists public.guard_counts (who text not null, kind text not null, day date not null, n int not null default 0, primary key (who, kind, day));
create table if not exists public.stat_daily (day date not null, kind text not null, n int not null default 0, primary key (day, kind));
alter table public.guard_salt enable row level security;
alter table public.guard_holds enable row level security;
alter table public.guard_counts enable row level security;
alter table public.stat_daily enable row level security;
revoke all on public.guard_salt, public.guard_holds, public.guard_counts, public.stat_daily from anon, authenticated;
drop policy if exists "admin read" on public.stat_daily;
create policy "admin read" on public.stat_daily for select to authenticated using (public.dsd_is_admin());
grant select on public.stat_daily to authenticated;

create or replace function public.dsd_who() returns text
language plpgsql stable security definer set search_path = public as $$
declare h json; ip text; a inet;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  ip := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1));
  begin
    a := trim(ip)::inet;
    if family(a) = 6 then a := network(set_masklen(a, 64)); end if;
    ip := a::text;
  exception when others then ip := 'none'; end;
  return encode(sha256(convert_to(coalesce(ip, 'none') || '|' || (select salt from guard_salt) || '|' || (now() at time zone 'Asia/Seoul')::date::text, 'utf8')), 'hex');
end $$;
revoke all on function public.dsd_who() from public, anon, authenticated;

create or replace function public.mural_reserve(p_season bigint, p_cells int[], p_sheep text)
returns table(order_no text, amount int, expires_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare s record; n int; o text; w text; held int; exp timestamptz := now() + interval '10 minutes';
begin
  select * into s from mural_seasons
   where id = p_season and status = 'active'
     and (now() at time zone 'Asia/Seoul')::date between starts_on and ends_on;
  if not found then raise exception 'SEASON_CLOSED'; end if;
  if p_sheep not in ('white','cream','gray','black') then raise exception 'BAD_SHEEP'; end if;
  if coalesce(array_length(p_cells, 1), 0) > 30 then raise exception 'TOO_MANY'; end if;
  select count(distinct c) into n from unnest(p_cells) c where c >= 0 and c < s.grid * s.grid;
  if n = 0 or n <> coalesce(array_length(p_cells, 1), 0) then raise exception 'BAD_CELLS'; end if;

  -- 10분이 지난 잠금은 풀기
  delete from mural_cells c
   where c.season_id = p_season and c.status = 'pending' and c.hold_until < now();
  update mural_orders m set status = 'expired'
   where m.season_id = p_season and m.status = 'pending' and m.expires_at < now();

  -- 한 사람이 잠글 수 있는 양: 동시에 30칸, 10분에 5번, 하루 30번
  w := dsd_who();
  perform pg_advisory_xact_lock(hashtext(w));
  delete from guard_holds g where g.at < now() - interval '1 day';
  if (select count(*) from guard_holds g where g.who = w and g.at > now() - interval '10 minutes') >= 5
     or (select count(*) from guard_holds g where g.who = w) >= 30 then raise exception 'SLOW_DOWN'; end if;
  select count(*) into held from mural_cells c join guard_holds g on g.order_no = c.order_no
   where g.who = w and c.status = 'pending' and c.hold_until > now();
  if held + n > 30 then raise exception 'HOLD_LIMIT'; end if;

  o := 'DSD-' || to_char(now() at time zone 'Asia/Seoul', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into guard_holds(who, order_no) values (w, o);
  insert into mural_orders(order_no, season_id, cells, sheep, amount, expires_at)
       values (o, p_season, p_cells, p_sheep, n * s.price, exp);
  begin
    insert into mural_cells(season_id, idx, status, sheep, order_no, hold_until)
    select p_season, c, 'pending', p_sheep, o, exp from unnest(p_cells) c;
  exception when unique_violation then
    raise exception 'CELL_TAKEN';
  end;
  return query select o, n * s.price, exp;
end $$;

-- 결제 확인 중 잠금 연장: 주문을 만든 때부터 20분을 넘길 수 없어요
create or replace function public.mural_extend_hold(p_order text) returns boolean
language plpgsql security definer set search_path = public as $$
declare o record; n int; lim timestamptz;
begin
  select * into o from mural_orders where order_no = p_order for update;
  if not found or o.status <> 'pending' then return false; end if;
  lim := o.created_at + interval '20 minutes';
  if now() >= lim then return false; end if;
  select count(*) into n from mural_cells where order_no = p_order and status = 'pending' and hold_until > now();
  if n <> array_length(o.cells, 1) then return false; end if;
  update mural_cells set hold_until = least(greatest(hold_until, now() + interval '5 minutes'), lim) where order_no = p_order and status = 'pending';
  update mural_orders set expires_at = least(greatest(expires_at, now() + interval '5 minutes'), lim) where order_no = p_order;
  return true;
end $$;
revoke all on function public.mural_extend_hold(text) from public, anon, authenticated;
grant execute on function public.mural_extend_hold(text) to service_role;

-- 방문 통계: 날짜별 합계만 남겨요 (누가 했는지는 남기지 않아요)
create or replace function public.stat_hit(p_kind text) returns void
language plpgsql security definer set search_path = public as $$
declare w text; c int; d date := (now() at time zone 'Asia/Seoul')::date;
begin
  if p_kind is null or p_kind not in ('visit','new','enter','chapel','gate_go','fund_open','fund_go','donate_open','acct_copy','apply_open','apply_go','shop_open','shop_go','mural_open') then return; end if;
  w := dsd_who();
  delete from guard_counts g where g.day < d;
  insert into guard_counts as g (who, kind, day, n) values (w, p_kind, d, 1)
    on conflict (who, kind, day) do update set n = g.n + 1 returning g.n into c;
  if c > 40 then return; end if;
  insert into stat_daily as t (day, kind, n) values (d, p_kind, 1)
    on conflict (day, kind) do update set n = t.n + 1;
end $$;
revoke all on function public.stat_hit(text) from public;
grant execute on function public.stat_hit(text) to anon, authenticated;
notify pgrst, 'reload schema';
-- ── 계정 저장 (카카오·구글로 저장한 이용자의 소품·텃밭·낚시 기록) ─────────
create table if not exists public.user_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  ver integer not null default 1,
  updated_at timestamptz not null default now(),
  constraint user_saves_size check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 60000)
);
alter table public.user_saves enable row level security;
revoke all on public.user_saves from anon, authenticated;
grant select on public.user_saves to authenticated;
drop policy if exists "own save read" on public.user_saves;
create policy "own save read" on public.user_saves for select to authenticated using (user_id = auth.uid());

-- 저장: 내 것만. p_ver가 서버와 다르면(다른 기기에서 먼저 저장) -1
create or replace function public.save_put(p_data jsonb, p_ver integer) returns integer
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); v integer;
begin
  if u is null then raise exception 'LOGIN'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) >= 60000 then raise exception 'BAD_DATA'; end if;
  if coalesce(p_ver, 0) = 0 then
    insert into user_saves(user_id, data) values (u, p_data) on conflict (user_id) do nothing returning ver into v;
  else
    -- 예전 화면이 모르는 항목(예: 이삭)은 지우지 않고 남겨요
    update user_saves set data = data || p_data, ver = ver + 1, updated_at = now() where user_id = u and ver = p_ver returning ver into v;
  end if;
  return coalesce(v, -1);
end $$;
revoke all on function public.save_put(jsonb, integer) from public, anon;
grant execute on function public.save_put(jsonb, integer) to authenticated;

-- 저장 기록과 계정 삭제 (본인만, 관리자 계정은 제외)
create or replace function public.save_leave() returns boolean
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then return false; end if;
  if dsd_is_admin() then delete from user_saves where user_id = u; return true; end if;
  delete from auth.users where id = u;
  return true;
end $$;
revoke all on function public.save_leave() from public, anon;
grant execute on function public.save_leave() to authenticated;

-- 관리자 확인: 이메일 확인을 마친 계정만 인정
create or replace function public.dsd_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from auth.users u join public.dsd_admins a on lower(a.email) = lower(u.email)
                 where u.id = auth.uid() and u.email_confirmed_at is not null);
$$;
notify pgrst, 'reload schema';
