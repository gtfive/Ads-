-- Mission Agni #42: enforce release workflow as the only content lifecycle authority.
-- Preserve catalogue/media version and audit history by disabling hard deletes.
drop policy if exists "Platform managers can delete catalogue items" on public.hub_catalogue_items;
drop policy if exists "Platform managers can delete Mission Agni media metadata" on public.hub_media_assets;
revoke delete on public.hub_catalogue_items from anon, authenticated;
revoke delete on public.hub_media_assets from anon, authenticated;

-- Status transitions and edits to published/archived content must use the
-- transaction-scoped release transition RPC, which sets this guard context.
create or replace function private.hub_guard_published_content()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $function$
begin
  if coalesce(current_setting('app.hub_release_transition', true), '') <> 'on' then
    if old.status is distinct from new.status then
      raise exception 'CONTENT_STATUS_REQUIRES_RELEASE_WORKFLOW'
        using errcode = '42501';
    end if;
    if old.status in ('published', 'archived') or new.status = 'published' then
      raise exception 'CONTENT_CHANGE_REQUIRES_RELEASE_WORKFLOW'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$function$;
revoke all on function private.hub_guard_published_content() from public, anon, authenticated;
