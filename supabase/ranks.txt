-- 도심당 · 다트·농구 순위와 물고기 최고 기록 (명예의 전당)
-- Supabase → SQL Editor에 붙여 넣고 한 번 실행해요. 여러 번 실행해도 괜찮아요.
-- nick.sql을 먼저 실행해요. 별명은 정해진 낱말 번호(a, b)와 숫자(c)로 저장하고, 계정을 연동한 사람은 닉네임이 보여요.
create table if not exists public.game_ranks (
  id bigint generated always as identity unique,
  game text not null check (game in ('dart','hoop')),
  pid uuid not null,
  a smallint not null check (a between 0 and 29),
  b smallint not null check (b between 0 and 29),
  c smallint not null check (c between 1 and 99),
  score int not null check (score between 1 and 700),
  at timestamptz not null default now(),
  primary key (game, pid)
);
create index if not exists game_ranks_top on public.game_ranks (game, score desc, at);
create table if not exists public.fish_ranks (
  fish smallint primary key check (fish between 0 and 49),
  pid uuid not null,
  a smallint not null check (a between 0 and 29),
  b smallint not null check (b between 0 and 29),
  c smallint not null check (c between 1 and 99),
  cm numeric(5,1) not null check (cm > 0),
  at timestamptz not null default now()
);
alter table public.game_ranks add column if not exists uid uuid references auth.users(id) on delete set null;
alter table public.fish_ranks add column if not exists uid uuid references auth.users(id) on delete set null;
alter table public.game_ranks enable row level security;
alter table public.fish_ranks enable row level security;
revoke all on public.game_ranks, public.fish_ranks from anon, authenticated;

-- 같은 곳에서 하루에 너무 많이 부르는 것을 막아요 (방문 통계와 같은 하루짜리 해시를 써요)
create or replace function public.rank_guard(p_kind text, p_max int) returns void
language plpgsql security definer set search_path = public as $$
declare w text := dsd_who(); n1 int; d date := (now() at time zone 'Asia/Seoul')::date;
begin
  delete from guard_counts g where g.day < d;
  insert into guard_counts as g (who, kind, day, n) values (w, p_kind, d, 1)
    on conflict (who, kind, day) do update set n = g.n + 1 returning g.n into n1;
  if n1 > p_max then raise exception 'SLOW_DOWN'; end if;
end $$;
revoke all on function public.rank_guard(text, int) from public, anon, authenticated;

create or replace function public.rank_pos(p_game text, p_pid uuid) returns int
language sql stable security definer set search_path = public as $$
  select 1 + (select count(*)::int from game_ranks o where o.game = m.game and (o.score > m.score or (o.score = m.score and (o.at < m.at or (o.at = m.at and o.id < m.id)))))
    from game_ranks m where m.game = p_game and m.pid = p_pid
$$;
revoke all on function public.rank_pos(text, uuid) from public, anon, authenticated;

-- 점수 올리기: 내 최고 점수일 때만 바뀌고, 지금 순위를 돌려줘요
create or replace function public.rank_put(p_game text, p_pid uuid, p_a int, p_b int, p_c int, p_score int) returns int
language plpgsql security definer set search_path = public as $$
begin
  if p_game is null or p_game not in ('dart','hoop') or p_pid is null or p_score is null or p_score < 1
     or p_score > (case p_game when 'dart' then 500 else 700 end) then raise exception 'BAD_DATA'; end if;
  perform rank_guard('rank_put', 200);
  insert into game_ranks as g (game, pid, a, b, c, score, uid) values (p_game, p_pid, p_a, p_b, p_c, p_score, auth.uid())
    on conflict (game, pid) do update set a = excluded.a, b = excluded.b, c = excluded.c, score = greatest(g.score, excluded.score), uid = coalesce(excluded.uid, g.uid),
      at = case when excluded.score > g.score then now() else g.at end;
  return rank_pos(p_game, p_pid);
end $$;
revoke all on function public.rank_put(text, uuid, int, int, int, int) from public;
grant execute on function public.rank_put(text, uuid, int, int, int, int) to anon, authenticated;

-- 30등까지와 내 줄
create or replace function public.rank_top(p_game text, p_pid uuid) returns table(pos int, id bigint, a int, b int, c int, score int, me boolean, nick text)
language sql stable security definer set search_path = public as $$
  with top as (select g.*, row_number() over (order by g.score desc, g.at, g.id)::int as p from game_ranks g where g.game = p_game order by g.score desc, g.at, g.id limit 30)
  select t.p, t.id, t.a::int, t.b::int, t.c::int, t.score, t.pid is not distinct from p_pid, k.nick from top t left join user_nicks k on k.user_id = t.uid
  union all
  select rank_pos(p_game, p_pid), m.id, m.a::int, m.b::int, m.c::int, m.score, true, k.nick from game_ranks m left join user_nicks k on k.user_id = m.uid
   where m.game = p_game and m.pid = p_pid and not exists (select 1 from top t where t.pid = p_pid)
  order by 1
$$;
revoke all on function public.rank_top(text, uuid) from public;
grant execute on function public.rank_top(text, uuid) to anon, authenticated;

-- 내 순위만 (바닥후광을 켤 수 있는지 볼 때)
create or replace function public.rank_mine(p_pid uuid) returns table(game text, pos int)
language sql stable security definer set search_path = public as $$
  select g.game, rank_pos(g.game, g.pid) from game_ranks g where g.pid = p_pid
$$;
revoke all on function public.rank_mine(uuid) from public;
grant execute on function public.rank_mine(uuid) to anon, authenticated;

-- 별명 바꾸기
create or replace function public.rank_name(p_pid uuid, p_a int, p_b int, p_c int) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_pid is null then return false; end if;
  perform rank_guard('rank_name', 60);
  update game_ranks g set a = p_a, b = p_b, c = p_c, uid = coalesce(auth.uid(), g.uid) where g.pid = p_pid;
  update fish_ranks f set a = p_a, b = p_b, c = p_c, uid = coalesce(auth.uid(), f.uid) where f.pid = p_pid;
  return true;
end $$;
revoke all on function public.rank_name(uuid, int, int, int) from public;
grant execute on function public.rank_name(uuid, int, int, int) to anon, authenticated;

-- 물고기 최고 기록 올리기: {"도감 번호": cm}. 그 물고기의 가장 큰 크기를 넘으면 받지 않아요
create or replace function public.fish_put(p_pid uuid, p_a int, p_b int, p_c int, p_list jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare k text; v text; i int; z numeric; mx int[] := array[40,100,100,60,17,20,60,22,25,15,15,5,10,6,15,10,9,8,8,11,10,10,13,14,10,10,40,40,90,20,22,30,50,45,20,17,20,15,25,40,14,14,15,28,30,70,25,15,85,90];
begin
  if p_pid is null or p_list is null or jsonb_typeof(p_list) <> 'object' or octet_length(p_list::text) > 2000 then raise exception 'BAD_DATA'; end if;
  perform rank_guard('fish_put', 100);
  for k, v in select * from jsonb_each_text(p_list) loop
    if k !~ '^\d{1,2}$' or v !~ '^\d{1,3}(\.\d)?$' then continue; end if;
    i := k::int; z := v::numeric;
    if i > 49 or z <= 0 or z > mx[i + 1] then continue; end if;
    insert into fish_ranks as f (fish, pid, a, b, c, cm, uid) values (i, p_pid, p_a, p_b, p_c, z, auth.uid())
      on conflict (fish) do update set pid = excluded.pid, a = excluded.a, b = excluded.b, c = excluded.c, cm = excluded.cm, uid = excluded.uid, at = now() where excluded.cm > f.cm;
  end loop;
end $$;
revoke all on function public.fish_put(uuid, int, int, int, jsonb) from public;
grant execute on function public.fish_put(uuid, int, int, int, jsonb) to anon, authenticated;

create or replace function public.fish_top(p_pid uuid) returns table(fish int, cm numeric, a int, b int, c int, me boolean, nick text)
language sql stable security definer set search_path = public as $$
  select f.fish::int, f.cm, f.a::int, f.b::int, f.c::int, f.pid is not distinct from p_pid, k.nick from fish_ranks f left join user_nicks k on k.user_id = f.uid order by f.fish
$$;
revoke all on function public.fish_top(uuid) from public;
grant execute on function public.fish_top(uuid) to anon, authenticated;

-- 이상한 기록 지우기: 관리자만
create or replace function public.rank_del(p_id bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not dsd_is_admin() then raise exception 'ADMIN_ONLY'; end if;
  delete from game_ranks where id = p_id;
  return found;
end $$;
revoke all on function public.rank_del(bigint) from public, anon;
grant execute on function public.rank_del(bigint) to authenticated;
notify pgrst, 'reload schema';
