-- Restrict admin-facing tables to the minimum privileges required by the API.
-- Row-level security remains the record-level authorization boundary.
revoke all privileges on table public.hub_user_notifications from public, anon, authenticated;
revoke all privileges on table public.hub_platform_integrations from public, anon, authenticated;
revoke all privileges on table public.hub_admin_audit_logs from public, anon, authenticated;

grant select on table public.hub_user_notifications to authenticated;
grant update (read_at) on table public.hub_user_notifications to authenticated;
grant select on table public.hub_platform_integrations to authenticated;
grant select on table public.hub_admin_audit_logs to authenticated;
