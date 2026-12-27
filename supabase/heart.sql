-- 한끼양 · 마음 보내기 (작물로 보내는 응원)
-- Supabase → SQL Editor에 붙여 넣고 한 번 실행해요. 여러 번 실행해도 괜찮아요. ranks.sql을 먼저 실행해요.
-- 누가 보냈는지는 남기지 않고, 날짜·작물·정해진 말 번호별 개수만 더해요.
create table if not exists public.hearts (
  day date not null,
  crop text not null check (crop ~ '^[a-z]{3,10}$'),
  msg smallint not null check (msg between 0 and 3),
  n bigint not null default 0 check (n >= 0),
  primary key (day, crop, msg)
);
alter table public.hearts enable row level security;
revoke all on public.hearts from anon, authenticated;

create or replace function public.heart_total() returns bigint
language sql stable security definer set search_path = public as $$
  select coalesce(sum(h.n), 0)::bigint from hearts h
$$;
revoke all on function public.heart_total() from public;
grant execute on function public.heart_total() to anon, authenticated;

-- 한 번에 50개까지, 하루 40번까지 보낼 수 있어요
create or replace function public.heart_send(p_pid uuid, p_crop text, p_n int, p_msg int) returns bigint
language plpgsql security definer set search_path = public as $$
begin
  if p_pid is null or p_n is null or p_n not between 1 and 50 or p_msg is null or p_msg not between 0 and 3
     or p_crop is null or p_crop not in ('sprout','lettuce','carrot','potato','corn','pumpkin','tulip','lavender','sunflower','rose','paprika','berry','tomato','melon','apple','citrus','peach','egg','duckegg','milk','clover') then raise exception 'BAD_DATA'; end if;
  perform rank_guard('heart_send', 40);
  insert into hearts as h (day, crop, msg, n) values ((now() at time zone 'Asia/Seoul')::date, p_crop, p_msg, p_n)
    on conflict (day, crop, msg) do update set n = h.n + excluded.n;
  return heart_total();
end $$;
revoke all on function public.heart_send(uuid, text, int, int) from public;
grant execute on function public.heart_send(uuid, text, int, int) to anon, authenticated;
