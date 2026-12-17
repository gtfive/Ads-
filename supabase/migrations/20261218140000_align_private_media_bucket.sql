do $$
begin
  if not exists (
    select 1 from storage.buckets
    where id = 'MISSION AGNI' and public = false
  ) then
    raise exception 'Expected private Storage bucket MISSION AGNI was not found';
  end if;
end $$;

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','image/gif']::text[]
where id = 'MISSION AGNI' and public = false;

drop policy if exists "Platform managers can read Mission Agni media objects" on storage.objects;
drop policy if exists "Platform managers can upload Mission Agni media objects" on storage.objects;
drop policy if exists "Platform managers can update Mission Agni media objects" on storage.objects;
drop policy if exists "Platform managers can delete Mission Agni media objects" on storage.objects;

create policy "Platform managers can read Mission Agni media objects"
on storage.objects for select to authenticated
using (bucket_id = 'MISSION AGNI' and (select private.hub_is_platform_content_manager()));

create policy "Platform managers can upload Mission Agni media objects"
on storage.objects for insert to authenticated
with check (bucket_id = 'MISSION AGNI' and (select private.hub_is_platform_content_manager()));

create policy "Platform managers can update Mission Agni media objects"
on storage.objects for update to authenticated
using (bucket_id = 'MISSION AGNI' and (select private.hub_is_platform_content_manager()))
with check (bucket_id = 'MISSION AGNI' and (select private.hub_is_platform_content_manager()));

create policy "Platform managers can delete Mission Agni media objects"
on storage.objects for delete to authenticated
using (bucket_id = 'MISSION AGNI' and (select private.hub_is_platform_content_manager()));
