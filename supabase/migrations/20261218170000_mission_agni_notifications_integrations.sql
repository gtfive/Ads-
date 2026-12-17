-- Mission Agni #39: persistent notification inbox and integration registry.
create table if not exists public.hub_user_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  source_event_id uuid not null references public.hub_content_release_events(id) on delete cascade,
  event_type text not null check (length(event_type) between 1 and 80),
  title text not null check (length(title) between 1 and 160),
  message text not null default '' check (length(message) <= 1000),
  severity text not null default 'info' check (severity in ('info','success','warning','critical')),
  action_url text check (action_url is null or (action_url like '/%' and action_url not like '//%' and length(action_url) <= 240)),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  unique (recipient_user_id, source_event_id)
);
create index if not exists hub_user_notifications_inbox_idx on public.hub_user_notifications(recipient_user_id, created_at desc);
alter table public.hub_user_notifications enable row level security;
drop policy if exists hub_user_notifications_read_own on public.hub_user_notifications;
create policy hub_user_notifications_read_own on public.hub_user_notifications for select to authenticated using (recipient_user_id = (select auth.uid()));
drop policy if exists hub_user_notifications_mark_own_read on public.hub_user_notifications;
create policy hub_user_notifications_mark_own_read on public.hub_user_notifications for update to authenticated using (recipient_user_id = (select auth.uid())) with check (recipient_user_id = (select auth.uid()));
revoke all on public.hub_user_notifications from anon, public;
grant select, update (read_at) on public.hub_user_notifications to authenticated;

create table if not exists public.hub_platform_integrations (
  id uuid primary key default gen_random_uuid(),
  provider_key text not null unique check (provider_key ~ '^[a-z][a-z0-9_]{1,59}$'),
  provider_name text not null check (length(provider_name) between 2 and 100),
  category text not null check (category in ('messaging','email','identity','analytics','automation','webhooks')),
  status text not null default 'not_configured' check (status in ('not_configured','pending','connected','error','disabled')),
  capabilities jsonb not null default '[]'::jsonb check (jsonb_typeof(capabilities) = 'array'),
  public_config jsonb not null default '{}'::jsonb check (jsonb_typeof(public_config) = 'object'),
  last_checked_at timestamptz,
  last_error_safe text check (last_error_safe is null or length(last_error_safe) <= 240),
  updated_at timestamptz not null default now()
);
alter table public.hub_platform_integrations enable row level security;
drop policy if exists hub_platform_integrations_manager_read on public.hub_platform_integrations;
create policy hub_platform_integrations_manager_read on public.hub_platform_integrations for select to authenticated using ((select private.hub_is_platform_content_manager()));
revoke all on public.hub_platform_integrations from anon, public;
grant select on public.hub_platform_integrations to authenticated;

insert into public.hub_platform_integrations(provider_key,provider_name,category,status,capabilities)
values
 ('twilio_sms','Twilio SMS','messaging','not_configured','["sms_otp","transactional_sms"]'::jsonb),
 ('smtp_email','SMTP Email','email','not_configured','["transactional_email","security_alerts"]'::jsonb),
 ('google_oauth','Google OAuth','identity','not_configured','["social_sign_in"]'::jsonb),
 ('facebook_oauth','Facebook OAuth','identity','not_configured','["social_sign_in"]'::jsonb),
 ('outbound_webhooks','Outbound Webhooks','webhooks','not_configured','["event_delivery","signed_payloads"]'::jsonb),
 ('analytics_provider','Analytics Provider','analytics','not_configured','["event_analytics"]'::jsonb)
on conflict (provider_key) do nothing;

create or replace function private.hub_notify_release_participants()
returns trigger language plpgsql security definer set search_path = public, auth, pg_temp
as $function$
declare
  release_row public.hub_content_releases%rowtype;
  notice_title text;
  notice_message text;
  notice_severity text := 'info';
begin
  select * into release_row from public.hub_content_releases where id = new.release_id;
  if not found then return new; end if;
  notice_title := case new.action
    when 'created' then 'New release draft created'
    when 'submitted' then 'Release submitted for review'
    when 'approved' then 'Release approved'
    when 'rejected' then 'Release needs changes'
    when 'published' then 'Content release published'
    when 'archived' then 'Content release archived'
    when 'rollback_draft_created' then 'Rollback draft created'
    else 'Release workflow updated' end;
  notice_severity := case when new.action in ('published','approved') then 'success' when new.action='rejected' then 'warning' else 'info' end;
  notice_message := left(coalesce(new.comment,'') || case when new.from_status is not null or new.to_status is not null
    then ' Status: ' || coalesce(new.from_status,'new') || ' → ' || coalesce(new.to_status,'unknown') || '.' else '' end, 1000);
  insert into public.hub_user_notifications(recipient_user_id,source_event_id,event_type,title,message,severity,action_url)
  select distinct recipient_id,new.id,new.action,notice_title,notice_message,notice_severity,'/owner-console'
  from unnest(array[release_row.created_by,release_row.reviewed_by,release_row.published_by,new.actor_id]) as recipients(recipient_id)
  where recipient_id is not null
  on conflict (recipient_user_id,source_event_id) do nothing;
  return new;
end;
$function$;
drop trigger if exists hub_release_event_notify_participants on public.hub_content_release_events;
create trigger hub_release_event_notify_participants after insert on public.hub_content_release_events for each row execute function private.hub_notify_release_participants();
revoke all on function private.hub_notify_release_participants() from public, anon, authenticated;
