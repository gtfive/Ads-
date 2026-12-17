-- Mission Agni #43: centralise platform permission decisions and close the media hard-delete bypass.
create or replace function private.hub_has_platform_permission(p_permission text)
returns boolean
language sql
stable
set search_path = public, auth, pg_temp
as $function$
  with actor_role as (
    select lower(coalesce(auth.jwt()->'app_metadata'->>'role', '')) as role
  )
  select case
    when p_permission in (
      'catalogue.read', 'catalogue.write',
      'media.read', 'media.write',
      'releases.read', 'releases.manage',
      'audit.read', 'integrations.read'
    ) then role in ('owner', 'manager')
    when p_permission in (
      'releases.approve', 'releases.reject',
      'releases.publish', 'releases.archive',
      'platform.roles.manage'
    ) then role = 'owner'
    else false
  end
  from actor_role;
$function$;

revoke all on function private.hub_has_platform_permission(text) from public, anon, authenticated;
grant execute on function private.hub_has_platform_permission(text) to authenticated;

create or replace function private.hub_is_platform_content_manager()
returns boolean
language sql
stable
set search_path = public, auth, private, pg_temp
as $function$
  select private.hub_has_platform_permission('catalogue.write');
$function$;
revoke all on function private.hub_is_platform_content_manager() from public, anon, authenticated;
grant execute on function private.hub_is_platform_content_manager() to authenticated;

create or replace function private.hub_is_platform_owner()
returns boolean
language sql
stable
set search_path = public, auth, private, pg_temp
as $function$
  select private.hub_has_platform_permission('platform.roles.manage');
$function$;
revoke all on function private.hub_is_platform_owner() from public, anon, authenticated;
grant execute on function private.hub_is_platform_owner() to authenticated;

-- #42 disabled metadata deletion; also disable direct Storage object deletion
-- so an authenticated Manager cannot bypass the release/archive workflow.
drop policy if exists "Platform managers can delete Mission Agni media objects" on storage.objects;
