-- Optimise platform RLS policies by evaluating JWT-backed helper calls once per statement.
drop policy if exists "Platform managers can view all catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can view all catalogue items"
  on public.hub_catalogue_items for select to authenticated
  using ((select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can create catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can create catalogue items"
  on public.hub_catalogue_items for insert to authenticated
  with check ((select private.hub_is_platform_content_manager()) and created_by = (select auth.uid()) and updated_by = (select auth.uid()));

drop policy if exists "Platform managers can update catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can update catalogue items"
  on public.hub_catalogue_items for update to authenticated
  using ((select private.hub_is_platform_content_manager()))
  with check ((select private.hub_is_platform_content_manager()) and updated_by = (select auth.uid()));

drop policy if exists "Platform managers can delete catalogue items" on public.hub_catalogue_items;
create policy "Platform managers can delete catalogue items"
  on public.hub_catalogue_items for delete to authenticated
  using ((select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can view Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can view Mission Agni media metadata"
  on public.hub_media_assets for select to authenticated
  using ((select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can upload Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can upload Mission Agni media metadata"
  on public.hub_media_assets for insert to authenticated
  with check ((select private.hub_is_platform_content_manager()) and uploaded_by = (select auth.uid()) and updated_by = (select auth.uid()));

drop policy if exists "Platform managers can update Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can update Mission Agni media metadata"
  on public.hub_media_assets for update to authenticated
  using ((select private.hub_is_platform_content_manager()))
  with check ((select private.hub_is_platform_content_manager()) and updated_by = (select auth.uid()));

drop policy if exists "Platform managers can delete Mission Agni media metadata" on public.hub_media_assets;
create policy "Platform managers can delete Mission Agni media metadata"
  on public.hub_media_assets for delete to authenticated
  using ((select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can read Mission Agni media objects" on storage.objects;
create policy "Platform managers can read Mission Agni media objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'mission-agni-media' and (select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can upload Mission Agni media objects" on storage.objects;
create policy "Platform managers can upload Mission Agni media objects"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'mission-agni-media' and (select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can update Mission Agni media objects" on storage.objects;
create policy "Platform managers can update Mission Agni media objects"
  on storage.objects for update to authenticated
  using (bucket_id = 'mission-agni-media' and (select private.hub_is_platform_content_manager()))
  with check (bucket_id = 'mission-agni-media' and (select private.hub_is_platform_content_manager()));

drop policy if exists "Platform managers can delete Mission Agni media objects" on storage.objects;
create policy "Platform managers can delete Mission Agni media objects"
  on storage.objects for delete to authenticated
  using (bucket_id = 'mission-agni-media' and (select private.hub_is_platform_content_manager()));
