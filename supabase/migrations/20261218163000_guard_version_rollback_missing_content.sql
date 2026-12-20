create or replace function public.hub_clone_content_release(p_source_release_id uuid,p_change_summary text default '')
returns public.hub_content_releases language plpgsql security definer
set search_path=public,auth,private,pg_temp as $$
declare v_role text:=coalesce(auth.jwt()->'app_metadata'->>'role',''); v_actor uuid:=auth.uid(); v_source public.hub_content_releases; v_version integer; v_new public.hub_content_releases; v_exists boolean;
begin
 if v_actor is null or v_role not in ('owner','manager') then raise exception 'FORBIDDEN' using errcode='42501'; end if;
 if coalesce(length(p_change_summary),0)>500 then raise exception 'CHANGE_SUMMARY_TOO_LONG' using errcode='22023'; end if;
 select * into v_source from public.hub_content_releases where id=p_source_release_id;
 if not found then raise exception 'SOURCE_RELEASE_NOT_FOUND' using errcode='P0002'; end if;
 if v_source.content_type='catalogue' then select exists(select 1 from public.hub_catalogue_items where id=v_source.content_id) into v_exists;
 else select exists(select 1 from public.hub_media_assets where id=v_source.content_id) into v_exists; end if;
 if not v_exists then raise exception 'SOURCE_CONTENT_NO_LONGER_EXISTS' using errcode='P0002'; end if;
 perform pg_advisory_xact_lock(hashtextextended(v_source.content_type||':'||v_source.content_id::text,0));
 select coalesce(max(version_number),0)+1 into v_version from public.hub_content_releases where content_type=v_source.content_type and content_id=v_source.content_id;
 insert into public.hub_content_releases(content_type,content_id,version_number,status,snapshot,change_summary,created_by)
 values(v_source.content_type,v_source.content_id,v_version,'draft',v_source.snapshot,coalesce(nullif(p_change_summary,''),'Rollback candidate from version '||v_source.version_number),v_actor) returning * into v_new;
 insert into public.hub_content_release_events(release_id,action,from_status,to_status,actor_id,comment)
 values(v_new.id,'created',null,'draft',v_actor,'Rollback candidate copied from release '||v_source.id||' (version '||v_source.version_number||'). Review required; live content unchanged.');
 return v_new;
end $$;