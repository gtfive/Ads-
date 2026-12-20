create or replace function private.hub_is_platform_owner()
returns boolean
language sql
stable
set search_path = public, auth, pg_temp
as $function$
  select coalesce(auth.jwt()->'app_metadata'->>'role', '') = 'owner';
$function$;

create table if not exists public.hub_content_releases (
  id uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('catalogue', 'media', 'website')),
  content_id uuid not null,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft'
    check (status in ('draft', 'preview', 'approved', 'published', 'rejected', 'archived')),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  change_summary text not null default '' check (char_length(change_summary) <= 500),
  created_by uuid not null references auth.users(id) on delete restrict,
  reviewed_by uuid references auth.users(id) on delete restrict,
  published_by uuid references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz,
  published_at timestamptz,
  unique (content_type, content_id, version_number),
  check ((status = 'published') = (published_by is not null and published_at is not null)),
  check ((status = 'approved') = (reviewed_by is not null and reviewed_at is not null))
);

create index if not exists hub_content_releases_lookup_idx
  on public.hub_content_releases (content_type, content_id, version_number desc);
create index if not exists hub_content_releases_status_idx
  on public.hub_content_releases (status, updated_at desc);

alter table public.hub_content_releases enable row level security;

drop policy if exists "Platform managers can view content releases" on public.hub_content_releases;
create policy "Platform managers can view content releases"
on public.hub_content_releases for select to authenticated
using ((select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can create working releases" on public.hub_content_releases;
create policy "Platform managers can create working releases"
on public.hub_content_releases for insert to authenticated
with check (
  (select private.hub_is_platform_content_manager())
  and (status in ('draft', 'preview') or (select private.hub_is_platform_owner()))
  and created_by = (select auth.uid())
);

drop policy if exists "Platform managers can update working releases" on public.hub_content_releases;
create policy "Platform managers can update working releases"
on public.hub_content_releases for update to authenticated
using ((select private.hub_is_platform_content_manager()))
with check (
  (select private.hub_is_platform_content_manager())
  and (status not in ('approved', 'published') or (select private.hub_is_platform_owner()))
);

grant select, insert, update on public.hub_content_releases to authenticated;
