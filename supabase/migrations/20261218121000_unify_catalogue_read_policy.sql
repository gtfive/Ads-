drop policy if exists "Platform managers can view all catalogue items" on public.hub_catalogue_items;
drop policy if exists "Public can view published catalogue items" on public.hub_catalogue_items;
create policy "Public and platform managers can view catalogue items"
  on public.hub_catalogue_items for select to public
  using (
    (status = 'published' and is_listed = true)
    or coalesce(((select auth.jwt())->'app_metadata'->>'role'), '') in ('owner','manager')
  );