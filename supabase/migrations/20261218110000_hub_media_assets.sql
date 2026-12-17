-- Mission Agni #36: real media asset metadata and private Storage access.
-- The bucket itself is created through the Supabase Storage API/Dashboard, not by editing storage tables.
create table if not exists public.hub_media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique check (char_length(storage_path) between 1 and 500),
  original_name text not null check (char_length(original_name) between 1 and 255),
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp','image/avif','image/gif')),
  size_bytes bigint not null check (size_bytes between 1 and 5242880),
  alt_text text not null default '' check (char_length(alt_text) <= 250),
  caption text not null default '' check (char_length(caption) <= 500),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hub_media_assets_status_created_idx
  on public.hub_media_assets (status, created_at desc);

alter table public.hub_media_assets enable row level security;

drop policy if exists "Platform managers can view Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can view Mission Agni media metadata"
  on public.hub_media_assets for select to authenticated
  using (private.hub_is_platform_content_manager());

drop policy if exists "Platform managers can upload Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can upload Mission Agni media metadata"
  on public.hub_media_assets for insert to authenticated
  with check (private.hub_is_platform_content_manager() and uploaded_by = auth.uid() and updated_by = auth.uid());

drop policy if exists "Platform managers can update Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can update Mission Agni media metadata"
  on public.hub_media_assets for update to authenticated
  using (private.hub_is_platform_content_manager())
  with check (private.hub_is_platform_content_manager() and updated_by = auth.uid());

drop policy if exists "Platform managers can delete Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can delete Mission Agni media metadata"
  on public.hub_media_assets for delete to authenticated
  using (private.hub_is_platform_content_manager());

grant select, insert, update, delete on public.hub_media_assets to authenticated;

create or replace function private.hub_media_set_updated_at()
returns trigger language plpgsql set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.hub_media_set_updated_at() from public, anon, authenticated;
drop trigger if exists hub_media_assets_set_updated_at on public.hub_media_assets;
create trigger hub_media_assets_set_updated_at
  before update on public.hub_media_assets
  for each row execute function private.hub_media_set_updated_at();

-- The bucket is private. No public read or upload policy is created.
drop policy if exists "Platform managers can read Mission Agni media objects" on storage.objects;
create policy "Platform managers can read Mission Agni media objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'mission-agni-media' and private.hub_is_platform_content_manager());

drop policy if exists "Platform managers can upload Mission Agni media objects" on storage.objects;
create policy "Platform managers can upload Mission Agni media objects"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'mission-agni-media' and private.hub_is_platform_content_manager());

drop policy if exists "Platform managers can update Mission Agni media objects" on storage.objects;
create policy "Platform managers can update Mission Agni media objects"
  on storage.objects for update to authenticated
  using (bucket_id = 'mission-agni-media' and private.hub_is_platform_content_manager())
  with check (bucket_id = 'mission-agni-media' and private.hub_is_platform_content_manager());

drop policy if exists "Platform managers can delete Mission Agni media objects" on storage.objects;
create policy "Platform managers can delete Mission Agni media objects"
  on storage.objects for delete to authenticated
  using (bucket_id = 'mission-agni-media' and private.hub_is_platform_content_manager());
