alter table public.hub_content_releases drop constraint if exists hub_content_releases_check;
alter table public.hub_content_releases drop constraint if exists hub_content_releases_check1;
alter table public.hub_content_releases add constraint hub_content_releases_approval_metadata_check check (status <> 'approved' or (reviewed_by is not null and reviewed_at is not null));
alter table public.hub_content_releases add constraint hub_content_releases_publish_metadata_check check (status not in ('published','archived') or (published_by is not null and published_at is not null));
alter table public.hub_content_release_events drop constraint if exists hub_content_release_events_action_check;
alter table public.hub_content_release_events add constraint hub_content_release_events_action_check check (action = any(array['created','updated','submit_for_review','approve','reject','publish','archive']::text[]));
