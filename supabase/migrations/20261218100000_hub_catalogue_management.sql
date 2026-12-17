-- Mission Agni #35: persistent catalogue for products, services, courses and tools.
create table if not exists public.hub_catalogue_items (
  id uuid primary key default gen_random_uuid(),
  item_key text not null unique check (item_key ~ '^[a-z0-9][a-z0-9-]{1,79}$'),
  item_type text not null check (item_type in ('product','service','course','tool')),
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null check (char_length(category) between 2 and 80),
  route text not null check (route like '/%' and char_length(route) <= 240),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  is_featured boolean not null default false,
  is_listed boolean not null default false,
  sort_order integer not null default 100 check (sort_order between 0 and 100000),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or is_listed = true)
);

create index if not exists hub_catalogue_public_order_idx
  on public.hub_catalogue_items (item_type, sort_order, created_at)
  where status = 'published' and is_listed = true;

create or replace function private.hub_is_platform_content_manager()
returns boolean
language sql stable
set search_path = public, auth, pg_temp
as $$
  select coalesce(auth.jwt()->'app_metadata'->>'platform_role', '') in ('owner','manager');
$$;

alter table public.hub_catalogue_items enable row level security;
drop policy if exists "Public can view published catalogue items" on public.hub_catalogue_items;
create policy "Public can view published catalogue items"
  on public.hub_catalogue_items for select
  using (status = 'published' and is_listed = true);

drop policy if exists "Platform managers can view all catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can view all catalogue items"
  on public.hub_catalogue_items for select to authenticated
  using (private.hub_is_platform_content_manager());

drop policy if exists "Platform managers can create catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can create catalogue items"
  on public.hub_catalogue_items for insert to authenticated
  with check (private.hub_is_platform_content_manager() and created_by = auth.uid() and updated_by = auth.uid());

drop policy if exists "Platform managers can update catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can update catalogue items"
  on public.hub_catalogue_items for update to authenticated
  using (private.hub_is_platform_content_manager())
  with check (private.hub_is_platform_content_manager() and updated_by = auth.uid());

drop policy if exists "Platform managers can delete catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can delete catalogue items"
  on public.hub_catalogue_items for delete to authenticated
  using (private.hub_is_platform_content_manager());

grant select on public.hub_catalogue_items to anon, authenticated;
grant insert, update, delete on public.hub_catalogue_items to authenticated;
revoke all on function private.hub_is_platform_content_manager() from public, anon;
grant execute on function private.hub_is_platform_content_manager() to authenticated;

create or replace function private.hub_catalogue_set_updated_at()
returns trigger language plpgsql set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.hub_catalogue_set_updated_at() from public, anon, authenticated;
drop trigger if exists hub_catalogue_items_set_updated_at on public.hub_catalogue_items;
create trigger hub_catalogue_items_set_updated_at
  before update on public.hub_catalogue_items
  for each row execute function private.hub_catalogue_set_updated_at();
