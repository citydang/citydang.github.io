-- 도심당 · 캠핑용품점 사진 벽
-- Supabase → SQL Editor에 붙여 넣고 한 번 실행해요. 여러 번 실행해도 괜찮아요. ranks.sql을 먼저 실행해요.
-- 사진 파일이 아니라 '어떤 용품을 어디에 놓았는지'만 저장하고, 보는 사람 화면에서 다시 그려요.
create table if not exists public.camp_shots (
  id bigint generated always as identity primary key,
  pid uuid not null,
  uid uuid references auth.users(id) on delete set null,
  a smallint not null check (a between 0 and 29),
  b smallint not null check (b between 0 and 29),
  c smallint not null check (c between 1 and 99),
  data jsonb not null check (octet_length(data::text) <= 8000),
  at timestamptz not null default now()
);
create index if not exists camp_shots_at on public.camp_shots (at desc);
create index if not exists camp_shots_pid on public.camp_shots (pid);
alter table public.camp_shots enable row level security;
revoke all on public.camp_shots from anon, authenticated;

create or replace function public.camp_nums(p jsonb, p_n int, p_max numeric) returns boolean
language plpgsql immutable set search_path = public as $$
declare e jsonb;
begin
  if p is null or jsonb_typeof(p) <> 'array' or jsonb_array_length(p) <> p_n then return false; end if;
  for e in select * from jsonb_array_elements(p) loop
    if jsonb_typeof(e) <> 'number' or abs((e #>> '{}')::numeric) > p_max then return false; end if;
  end loop;
  return true;
end $$;
revoke all on function public.camp_nums(jsonb, int, numeric) from public, anon, authenticated;

-- 사진 걸기: 형식을 하나씩 확인해 새로 만든 값만 저장해요. 한 사람이 3장까지
create or replace function public.camp_put(p_pid uuid, p_a int, p_b int, p_c int, p_data jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare e jsonb; items jsonb := '[]'::jsonb; o jsonb; l jsonb; n int; r bigint;
begin
  if p_pid is null or p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 8000
     or coalesce(p_data ->> 'b', '') !~ '^[a-z]{3,8}$' or not camp_nums(p_data -> 'c', 7, 130)
     or coalesce(jsonb_typeof(p_data -> 'i'), '') <> 'array' or jsonb_array_length(p_data -> 'i') > 80 then raise exception 'BAD_DATA'; end if;
  for e in select * from jsonb_array_elements(p_data -> 'i') loop
    if jsonb_typeof(e) <> 'array' or jsonb_array_length(e) <> 4 or coalesce(e ->> 0, '') !~ '^[a-z][a-z0-9]{1,8}$'
       or not camp_nums(jsonb_build_array(e -> 1, e -> 2, e -> 3), 3, 20) then raise exception 'BAD_DATA'; end if;
    items := items || jsonb_build_array(jsonb_build_array(e ->> 0, e -> 1, e -> 2, e -> 3));
  end loop;
  o := jsonb_build_object('v', 1, 'b', p_data ->> 'b', 'i', items, 'c', p_data -> 'c');
  l := p_data -> 'l';
  if l is not null and jsonb_typeof(l) = 'array' and jsonb_array_length(l) = 7 then
    if not camp_nums(jsonb_build_array(l -> 0, l -> 1, l -> 2, l -> 5, l -> 6), 5, 20)
       or coalesce(l ->> 3, '') !~ '^[a-zA-Z0-9_-]{1,20}$' or coalesce(l ->> 4, '') !~ '^[a-zA-Z0-9~_-]{0,80}$' then raise exception 'BAD_DATA'; end if;
    o := o || jsonb_build_object('l', jsonb_build_array(l -> 0, l -> 1, l -> 2, l ->> 3, coalesce(l ->> 4, ''), l -> 5, l -> 6));
  end if;
  perform rank_guard('camp_put', 20);
  perform pg_advisory_xact_lock(hashtext('camp:' || p_pid::text));
  select count(*) into n from camp_shots s where s.pid = p_pid or (auth.uid() is not null and s.uid = auth.uid());
  if n >= 3 then raise exception 'FULL'; end if;
  insert into camp_shots (pid, uid, a, b, c, data) values (p_pid, auth.uid(), p_a, p_b, p_c, o) returning id into r;
  return r;
end $$;
revoke all on function public.camp_put(uuid, int, int, int, jsonb) from public;
grant execute on function public.camp_put(uuid, int, int, int, jsonb) to anon, authenticated;

-- 새로 걸린 24장과 내 사진
create or replace function public.camp_list(p_pid uuid) returns table(id bigint, a int, b int, c int, data jsonb, me boolean, nick text, at timestamptz)
language sql stable security definer set search_path = public as $$
  with s as (select q.*, (q.pid is not distinct from p_pid or (auth.uid() is not null and q.uid = auth.uid())) as mine, row_number() over (order by q.at desc, q.id desc) as n from camp_shots q)
  select s.id, s.a::int, s.b::int, s.c::int, s.data, s.mine, k.nick, s.at from s left join user_nicks k on k.user_id = s.uid
   where s.n <= 24 or s.mine order by s.at desc, s.id desc
$$;
revoke all on function public.camp_list(uuid) from public;
grant execute on function public.camp_list(uuid) to anon, authenticated;

-- 사진 내리기: 건 사람이나 관리자만
create or replace function public.camp_del(p_id bigint, p_pid uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  delete from camp_shots s where s.id = p_id and (s.pid = p_pid or (auth.uid() is not null and s.uid = auth.uid()) or dsd_is_admin());
  return found;
end $$;
revoke all on function public.camp_del(bigint, uuid) from public;
grant execute on function public.camp_del(bigint, uuid) to anon, authenticated;
notify pgrst, 'reload schema';
