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
