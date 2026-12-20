-- Mission Agni #37: secure release transitions and immutable event history.
create table if not exists public.hub_content_release_events (
 id uuid primary key default gen_random_uuid(),
 release_id uuid not null references public.hub_content_releases(id) on delete restrict,
 action text not null check(action in ('created','updated','submit_for_review','approve','reject','publish','archive')),
 from_status text,
 to_status text not null,
 actor_id uuid not null references auth.users(id) on delete restrict,
 comment text not null default '' check(char_length(comment)<=1000),
 created_at timestamptz not null default now()
);
create index if not exists hub_release_events_release_idx on public.hub_content_release_events(release_id,created_at desc);
alter table public.hub_content_release_events enable row level security;
drop policy if exists "Platform managers can view release events" on public.hub_content_release_events;
create policy "Platform managers can view release events" on public.hub_content_release_events for select to authenticated using((select private.hub_is_platform_content_manager()));
revoke insert,update,delete on public.hub_content_release_events from anon,authenticated;
grant select on public.hub_content_release_events to authenticated;
drop policy if exists "Platform managers can create working releases" on public.hub_content_releases;
drop policy if exists "Platform managers can update working releases" on public.hub_content_releases;
revoke insert,update,delete on public.hub_content_releases from anon,authenticated;
grant select on public.hub_content_releases to authenticated;

create or replace function public.hub_create_content_release(p_content_type text,p_content_id uuid,p_change_summary text default '')
returns public.hub_content_releases language plpgsql security definer
set search_path=public,auth,private,pg_temp as $$
declare v_role text:=coalesce(auth.jwt()->'app_metadata'->>'role',''); v_actor uuid:=auth.uid(); v_snapshot jsonb; v_version int; v_release public.hub_content_releases;
begin
 if v_actor is null or v_role not in ('owner','manager') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if p_content_type not in ('catalogue','media') or coalesce(length(p_change_summary),0)>500 then raise exception 'INVALID_RELEASE_INPUT' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_content_type||':'||p_content_id::text,0));
 if p_content_type='catalogue' then select to_jsonb(c) into v_snapshot from public.hub_catalogue_items c where c.id=p_content_id;
 else select to_jsonb(m) into v_snapshot from public.hub_media_assets m where m.id=p_content_id; end if;
 if v_snapshot is null then raise exception 'CONTENT_NOT_FOUND' using errcode='P0002'; end if;
 select coalesce(max(version_number),0)+1 into v_version from public.hub_content_releases where content_type=p_content_type and content_id=p_content_id;
 insert into public.hub_content_releases(content_type,content_id,version_number,status,snapshot,change_summary,created_by)
 values(p_content_type,p_content_id,v_version,'draft',v_snapshot,coalesce(p_change_summary,''),v_actor) returning * into v_release;
 insert into public.hub_content_release_events(release_id,action,to_status,actor_id,comment) values(v_release.id,'created','draft',v_actor,coalesce(p_change_summary,''));
 return v_release;
end $$;

create or replace function public.hub_update_content_release(p_release_id uuid,p_snapshot jsonb,p_change_summary text default '')
returns public.hub_content_releases language plpgsql security definer
set search_path=public,auth,private,pg_temp as $$
declare v_role text:=coalesce(auth.jwt()->'app_metadata'->>'role',''); v_actor uuid:=auth.uid(); v_release public.hub_content_releases; v_clean jsonb;
begin
 if v_actor is null or v_role not in ('owner','manager') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if p_snapshot is null or jsonb_typeof(p_snapshot)<>'object' or coalesce(length(p_change_summary),0)>500 then raise exception 'INVALID_RELEASE_INPUT' using errcode='22023'; end if;
 select * into v_release from public.hub_content_releases where id=p_release_id for update;
 if not found then raise exception 'RELEASE_NOT_FOUND' using errcode='P0002'; end if;
 if v_release.status not in ('draft','rejected') then raise exception 'RELEASE_NOT_EDITABLE' using errcode='55000'; end if;
 if v_release.content_type='catalogue' then
  v_clean:=p_snapshot-'id'-'created_by'-'updated_by'-'created_at'-'updated_at'-'status'-'is_listed';
  if not(v_clean?'title' and v_clean?'item_type' and v_clean?'category' and v_clean?'route') then raise exception 'INCOMPLETE_CATALOGUE_SNAPSHOT' using errcode='22023'; end if;
 else
  v_clean:=p_snapshot-'id'-'uploaded_by'-'updated_by'-'created_at'-'updated_at'-'status'-'storage_path';
  if not(v_clean?'original_name' and v_clean?'mime_type' and v_clean?'size_bytes') then raise exception 'INCOMPLETE_MEDIA_SNAPSHOT' using errcode='22023'; end if;
 end if;
 update public.hub_content_releases set snapshot=v_clean,change_summary=coalesce(p_change_summary,''),updated_at=now() where id=p_release_id returning * into v_release;
 insert into public.hub_content_release_events(release_id,action,from_status,to_status,actor_id,comment) values(p_release_id,'updated',v_release.status,v_release.status,v_actor,coalesce(p_change_summary,''));
 return v_release;
end $$;

create or replace function public.hub_transition_content_release(p_release_id uuid,p_action text,p_comment text default '')
returns public.hub_content_releases language plpgsql security definer
set search_path=public,auth,private,pg_temp as $$
declare v_role text:=coalesce(auth.jwt()->'app_metadata'->>'role',''); v_actor uuid:=auth.uid(); v_release public.hub_content_releases; v_from text; v_to text;
begin
 if v_actor is null or v_role not in ('owner','manager') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if coalesce(length(p_comment),0)>1000 then raise exception 'COMMENT_TOO_LONG' using errcode='22023'; end if;
 select * into v_release from public.hub_content_releases where id=p_release_id for update;
 if not found then raise exception 'RELEASE_NOT_FOUND' using errcode='P0002'; end if;
 v_from:=v_release.status;
 if p_action='submit_for_review' and v_from in ('draft','rejected') then v_to:='preview';
 elsif p_action='approve' and v_role='owner' and v_from='preview' then v_to:='approved';
 elsif p_action='reject' and v_role='owner' and v_from='preview' then v_to:='rejected';
 elsif p_action='publish' and v_role='owner' and v_from='approved' then v_to:='published';
 elsif p_action='archive' and v_role='owner' and v_from='published' then v_to:='archived';
 else raise exception 'INVALID_TRANSITION_OR_PERMISSION' using errcode='42501'; end if;

 if p_action in ('publish','archive') then
  perform set_config('app.hub_release_transition','on',true);
  if v_release.content_type='catalogue' then
   update public.hub_catalogue_items set title=coalesce(v_release.snapshot->>'title',title),description=coalesce(v_release.snapshot->>'description',description),
    item_type=coalesce(v_release.snapshot->>'item_type',item_type),category=coalesce(v_release.snapshot->>'category',category),route=coalesce(v_release.snapshot->>'route',route),
    is_featured=coalesce((v_release.snapshot->>'is_featured')::boolean,is_featured),sort_order=coalesce((v_release.snapshot->>'sort_order')::int,sort_order),
    status=case when p_action='publish' then 'published' else 'archived' end,is_listed=(p_action='publish'),updated_by=v_actor,updated_at=now() where id=v_release.content_id;
  else
   update public.hub_media_assets set original_name=coalesce(v_release.snapshot->>'original_name',original_name),category=coalesce(v_release.snapshot->>'category',category),
    alt_text=coalesce(v_release.snapshot->>'alt_text',alt_text),caption=coalesce(v_release.snapshot->>'caption',caption),
    status=case when p_action='publish' then 'published' else 'archived' end,updated_by=v_actor,updated_at=now() where id=v_release.content_id;
  end if;
  if not found then raise exception 'SOURCE_CONTENT_NOT_FOUND' using errcode='P0002'; end if;
 end if;
 update public.hub_content_releases set status=v_to,
  reviewed_by=case when p_action in ('approve','reject') then v_actor else reviewed_by end,
  reviewed_at=case when p_action in ('approve','reject') then now() else reviewed_at end,
  published_by=case when p_action='publish' then v_actor else published_by end,
  published_at=case when p_action='publish' then now() else published_at end,updated_at=now()
 where id=p_release_id returning * into v_release;
 insert into public.hub_content_release_events(release_id,action,from_status,to_status,actor_id,comment) values(p_release_id,p_action,v_from,v_to,v_actor,coalesce(p_comment,''));
 return v_release;
end $$;

create or replace function private.hub_guard_published_content()
returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
 if (old.status='published' or new.status='published' or old.status='archived')
 and coalesce(current_setting('app.hub_release_transition',true),'')<>'on' then
  raise exception 'PUBLISHING_REQUIRES_APPROVED_RELEASE' using errcode='42501';
 end if;
 return new;
end $$;
drop trigger if exists hub_catalogue_release_guard on public.hub_catalogue_items;
create trigger hub_catalogue_release_guard before update on public.hub_catalogue_items for each row execute function private.hub_guard_published_content();
drop trigger if exists hub_media_release_guard on public.hub_media_assets;
create trigger hub_media_release_guard before update on public.hub_media_assets for each row execute function private.hub_guard_published_content();

revoke all on function public.hub_create_content_release(text,uuid,text) from public,anon;
revoke all on function public.hub_update_content_release(uuid,jsonb,text) from public,anon;
revoke all on function public.hub_transition_content_release(uuid,text,text) from public,anon;
grant execute on function public.hub_create_content_release(text,uuid,text) to authenticated;
grant execute on function public.hub_update_content_release(uuid,jsonb,text) to authenticated;
grant execute on function public.hub_transition_content_release(uuid,text,text) to authenticated;
