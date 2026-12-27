-- 한끼양 · 닉네임 (카카오·구글 계정을 연동한 사람만)
-- Supabase → SQL Editor에 붙여 넣고 한 번 실행해요. 여러 번 실행해도 괜찮아요. ranks.sql보다 먼저 실행해요.
-- 한글만 1~4글자 또는 영어만 1~8글자. 기호·숫자·띄어쓰기는 서버가 받지 않아서 코드를 넣을 수 없어요.
create or replace function public.nick_ok(p text) returns boolean
language sql immutable set search_path = public as $$
  select p is not null and p ~ '^([가-힣]{1,4}|[A-Za-z]{1,8})$'
    and lower(p) !~ '(운영|관리자|도심당|한끼양|매니저|목사|씨발|시발|씨팔|병신|지랄|새끼|좆|보지|자지|섹스|창녀|admin|master|manager|citydang|official|fuck|shit|sex|bitch|dick|porn|nazi)'
$$;
create table if not exists public.user_nicks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pub uuid not null unique default gen_random_uuid(),   -- 다른 방문자에게 보이는 번호 (계정 번호가 아니에요)
  nick text not null check (public.nick_ok(nick)),
  at timestamptz not null default now()
);
create unique index if not exists user_nicks_one on public.user_nicks (lower(nick));
alter table public.user_nicks enable row level security;
revoke all on public.user_nicks from anon, authenticated;

-- 정하기·바꾸기: OK / BAD(쓸 수 없는 말) / TAKEN(이미 있음) / WAIT(하루 10번까지)
create or replace function public.nick_set(p_nick text) returns text
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); c int; d date := (now() at time zone 'Asia/Seoul')::date;
begin
  if u is null then raise exception 'LOGIN'; end if;
  if not coalesce(nick_ok(p_nick), false) then return 'BAD'; end if;
  insert into guard_counts as g (who, kind, day, n) values (encode(sha256(convert_to(u::text, 'utf8')), 'hex'), 'nick', d, 1)
    on conflict (who, kind, day) do update set n = g.n + 1 returning g.n into c;
  if c > 10 then return 'WAIT'; end if;
  begin
    insert into user_nicks as k (user_id, nick) values (u, p_nick) on conflict (user_id) do update set nick = excluded.nick, at = now();
  exception when unique_violation then return 'TAKEN'; end;
  return 'OK';
end $$;
revoke all on function public.nick_set(text) from public, anon;
grant execute on function public.nick_set(text) to authenticated;

create or replace function public.nick_mine() returns table(pub uuid, nick text)
language sql stable security definer set search_path = public as $$ select k.pub, k.nick from user_nicks k where k.user_id = auth.uid() $$;
revoke all on function public.nick_mine() from public, anon;
grant execute on function public.nick_mine() to authenticated;

-- 함께 있는 사람의 닉네임: 화면에 보이는 이름은 늘 서버에서 확인한 것만 써요
create or replace function public.nick_of(p_pub uuid[]) returns table(pub uuid, nick text)
language sql stable security definer set search_path = public as $$ select k.pub, k.nick from user_nicks k where k.pub = any(p_pub[1:60]) $$;
revoke all on function public.nick_of(uuid[]) from public;
grant execute on function public.nick_of(uuid[]) to anon, authenticated;

-- 부적절한 닉네임 지우기: 관리자만
create or replace function public.nick_del(p_nick text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not dsd_is_admin() then raise exception 'ADMIN_ONLY'; end if;
  delete from user_nicks k where lower(k.nick) = lower(p_nick);
  return found;
end $$;
revoke all on function public.nick_del(text) from public, anon;
grant execute on function public.nick_del(text) to authenticated;
notify pgrst, 'reload schema';
