create or replace function private.hub_write_admin_audit_log()
returns trigger language plpgsql security definer set search_path=public,auth,private,pg_temp as $$
declare v_before jsonb; v_after jsonb; v_source jsonb; v_changed text[]:='{}'; v_actor uuid:=auth.uid(); v_role text:=coalesce(auth.jwt()->'app_metadata'->>'role','unknown'); v_target text; v_category text; v_key text;
begin
 if tg_op<>'INSERT' then v_before:=to_jsonb(old)-array['access_token','refresh_token','token','secret','password','otp','email','phone','payment_details','storage_path','user_id','owner_id','invited_by']; end if;
 if tg_op<>'DELETE' then v_after:=to_jsonb(new)-array['access_token','refresh_token','token','secret','password','otp','email','phone','payment_details','storage_path','user_id','owner_id','invited_by']; end if;
 v_source:=coalesce(v_after,v_before); v_target:=coalesce(v_source->>'id',v_source->>'service_key',v_source->>'item_key','unknown');
 v_category:=case when tg_table_name='hub_media_assets' then 'Media' when tg_table_name in ('hub_content_releases','hub_content_release_events') then 'Publishing' when tg_table_name in ('hub_services','hub_workspaces') then 'System' when tg_table_name='hub_workspace_members' then 'System' else 'Content' end;
 if tg_op='UPDATE' then for v_key in select jsonb_object_keys(coalesce(v_before,'{}'::jsonb)||coalesce(v_after,'{}'::jsonb)) loop if (v_before->v_key) is distinct from (v_after->v_key) then v_changed:=array_append(v_changed,v_key); end if; end loop;
 elsif tg_op='INSERT' then select coalesce(array_agg(k),'{}') into v_changed from jsonb_object_keys(v_after) k;
 else select coalesce(array_agg(k),'{}') into v_changed from jsonb_object_keys(v_before) k; end if;
 insert into public.hub_admin_audit_logs(event_type,event_category,target_table,target_id,action,actor_id,actor_role,changed_fields,before_data,after_data)
 values(tg_table_name||'.'||lower(tg_op),v_category,tg_table_name,v_target,tg_op,v_actor,v_role,v_changed,
 case when tg_table_name='hub_content_releases' then v_before-'snapshot' else v_before end,
 case when tg_table_name='hub_content_releases' then v_after-'snapshot' else v_after end);
 if tg_op='DELETE' then return old; else return new; end if;
end $$;
drop trigger if exists hub_audit_workspace_members on public.hub_workspace_members;
create trigger hub_audit_workspace_members after insert or update or delete on public.hub_workspace_members for each row execute function private.hub_write_admin_audit_log();
drop trigger if exists hub_audit_workspaces on public.hub_workspaces;
create trigger hub_audit_workspaces after insert or update or delete on public.hub_workspaces for each row execute function private.hub_write_admin_audit_log();
