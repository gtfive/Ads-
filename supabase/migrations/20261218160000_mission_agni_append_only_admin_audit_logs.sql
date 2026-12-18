create table if not exists public.hub_admin_audit_logs (
 id uuid primary key default gen_random_uuid(), event_type text not null,
 event_category text not null check(event_category in ('Content','Media','Publishing','System')),
 target_table text not null,target_id text not null,
 action text not null check(action in ('INSERT','UPDATE','DELETE')),
 actor_id uuid references auth.users(id) on delete set null,actor_role text not null default 'unknown',
 changed_fields text[] not null default '{}',before_data jsonb,after_data jsonb,
 outcome text not null default 'success' check(outcome in ('success','denied','failed')),created_at timestamptz not null default now()
);
create index if not exists hub_admin_audit_logs_created_idx on public.hub_admin_audit_logs(created_at desc);
create index if not exists hub_admin_audit_logs_category_idx on public.hub_admin_audit_logs(event_category,created_at desc);
create index if not exists hub_admin_audit_logs_actor_idx on public.hub_admin_audit_logs(actor_id,created_at desc);
create index if not exists hub_admin_audit_logs_target_idx on public.hub_admin_audit_logs(target_table,target_id,created_at desc);
alter table public.hub_admin_audit_logs enable row level security;
drop policy if exists "Platform managers can read admin audit logs" on public.hub_admin_audit_logs;
create policy "Platform managers can read admin audit logs" on public.hub_admin_audit_logs for select to authenticated using((select private.hub_is_platform_content_manager()));
revoke all on public.hub_admin_audit_logs from anon,authenticated;
grant select on public.hub_admin_audit_logs to authenticated;
create or replace function private.hub_write_admin_audit_log() returns trigger language plpgsql security definer set search_path=public,auth,private,pg_temp as $$
declare v_before jsonb; v_after jsonb; v_source jsonb; v_changed text[]:='{}'; v_actor uuid:=auth.uid(); v_role text:=coalesce(auth.jwt()->'app_metadata'->>'role','unknown'); v_target text; v_category text; v_key text;
begin
 if tg_op<>'INSERT' then v_before:=to_jsonb(old)-array['access_token','refresh_token','token','secret','password','otp','email','phone','payment_details','storage_path']; end if;
 if tg_op<>'DELETE' then v_after:=to_jsonb(new)-array['access_token','refresh_token','token','secret','password','otp','email','phone','payment_details','storage_path']; end if;
 v_source:=coalesce(v_after,v_before); v_target:=coalesce(v_source->>'id',v_source->>'service_key',v_source->>'item_key','unknown');
 v_category:=case when tg_table_name='hub_media_assets' then 'Media' when tg_table_name in ('hub_content_releases','hub_content_release_events') then 'Publishing' when tg_table_name='hub_services' then 'System' else 'Content' end;
 if tg_op='UPDATE' then
  for v_key in select jsonb_object_keys(coalesce(v_before,'{}'::jsonb)||coalesce(v_after,'{}'::jsonb)) loop if (v_before->v_key) is distinct from (v_after->v_key) then v_changed:=array_append(v_changed,v_key); end if; end loop;
 elsif tg_op='INSERT' then select coalesce(array_agg(k),'{}') into v_changed from jsonb_object_keys(v_after) k;
 else select coalesce(array_agg(k),'{}') into v_changed from jsonb_object_keys(v_before) k; end if;
 insert into public.hub_admin_audit_logs(event_type,event_category,target_table,target_id,action,actor_id,actor_role,changed_fields,before_data,after_data)
 values(tg_table_name||'.'||lower(tg_op),v_category,tg_table_name,v_target,tg_op,v_actor,v_role,v_changed,
 case when tg_table_name='hub_content_releases' then v_before-'snapshot' else v_before end,
 case when tg_table_name='hub_content_releases' then v_after-'snapshot' else v_after end);
 if tg_op='DELETE' then return old; else return new; end if;
end $$;
drop trigger if exists hub_audit_catalogue on public.hub_catalogue_items;
create trigger hub_audit_catalogue after insert or update or delete on public.hub_catalogue_items for each row execute function private.hub_write_admin_audit_log();
drop trigger if exists hub_audit_media on public.hub_media_assets;
create trigger hub_audit_media after insert or update or delete on public.hub_media_assets for each row execute function private.hub_write_admin_audit_log();
drop trigger if exists hub_audit_releases on public.hub_content_releases;
create trigger hub_audit_releases after insert or update or delete on public.hub_content_releases for each row execute function private.hub_write_admin_audit_log();
drop trigger if exists hub_audit_release_events on public.hub_content_release_events;
create trigger hub_audit_release_events after insert or update or delete on public.hub_content_release_events for each row execute function private.hub_write_admin_audit_log();
drop trigger if exists hub_audit_services on public.hub_services;
create trigger hub_audit_services after insert or update or delete on public.hub_services for each row execute function private.hub_write_admin_audit_log();
revoke all on function private.hub_write_admin_audit_log() from public,anon,authenticated;
