-- Persistent, Owner-controlled public website configuration.
create table if not exists public.hub_website_drafts (
  id boolean primary key default true check (id = true),
  config jsonb not null,
  updated_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.hub_website_published (
  id boolean primary key default true check (id = true),
  config jsonb not null,
  published_by uuid references auth.users(id),
  published_at timestamptz not null default now()
);

alter table public.hub_website_drafts enable row level security;
alter table public.hub_website_published enable row level security;

revoke all on public.hub_website_drafts from public, anon, authenticated;
revoke all on public.hub_website_published from public, anon, authenticated;
grant select, insert, update on public.hub_website_drafts to authenticated;
grant select on public.hub_website_published to anon, authenticated;
grant insert, update on public.hub_website_published to authenticated;

drop policy if exists hub_website_drafts_owner_select on public.hub_website_drafts;
drop policy if exists hub_website_drafts_owner_insert on public.hub_website_drafts;
drop policy if exists hub_website_drafts_owner_update on public.hub_website_drafts;
drop policy if exists hub_website_published_public_select on public.hub_website_published;
drop policy if exists hub_website_published_owner_write on public.hub_website_published;

create policy hub_website_drafts_owner_select
  on public.hub_website_drafts for select to authenticated
  using (private.hub_is_platform_owner());
create policy hub_website_drafts_owner_insert
  on public.hub_website_drafts for insert to authenticated
  with check (private.hub_is_platform_owner() and updated_by = (select auth.uid()));
create policy hub_website_drafts_owner_update
  on public.hub_website_drafts for update to authenticated
  using (private.hub_is_platform_owner())
  with check (private.hub_is_platform_owner() and updated_by = (select auth.uid()));

create policy hub_website_published_public_select
  on public.hub_website_published for select to anon, authenticated
  using (true);
create policy hub_website_published_owner_write
  on public.hub_website_published for all to authenticated
  using (private.hub_is_platform_owner())
  with check (private.hub_is_platform_owner());

insert into public.hub_website_published (id, config)
values (
  true,
  jsonb_build_object(
    'siteTitle', 'Mission Agni',
    'logoText', 'A.',
    'ctaText', 'Explore ecosystem',
    'siteDescription', 'A unified AI technology ecosystem for business, learning and intelligent workflows.',
    'banner', 'Build smarter. Move forward.',
    'publicLinks', jsonb_build_array(
      jsonb_build_object('id','business','label','Business','href','/business-solutions','visible',true),
      jsonb_build_object('id','campaigns','label','Ads & Campaigns','href','/analytics','visible',true),
      jsonb_build_object('id','services','label','All Services','href','/hub','visible',true),
      jsonb_build_object('id','products','label','Products','href','/products','visible',true),
      jsonb_build_object('id','learning','label','Learning Discovery','href','/learning','visible',true),
      jsonb_build_object('id','studio','label','AI Studio','href','/ai-studio','visible',true),
      jsonb_build_object('id','assistant','label','AI Assistant','href','/ai-assistant','visible',true),
      jsonb_build_object('id','integrations','label','API & Integrations','href','/integrations','visible',true),
      jsonb_build_object('id','marketplace','label','Marketplace','href','/marketplace','visible',true),
      jsonb_build_object('id','developers','label','Developers','href','/developers','visible',true),
      jsonb_build_object('id','pricing','label','Pricing','href','/pricing','visible',true),
      jsonb_build_object('id','support','label','Help & Support','href','/support','visible',true)
    ),
    'publicSections', jsonb_build_array(
      jsonb_build_object('id','hero','name','Homepage hero banner','description','Main headline, description and primary call to action','visible',true),
      jsonb_build_object('id','featured','name','Featured products & services','description','Selected items highlighted on the homepage','visible',true),
      jsonb_build_object('id','business','name','Business solutions','description','Business-focused product and service introduction','visible',true),
      jsonb_build_object('id','learning','name','Learning discovery','description','Learning and career discovery entry point','visible',true),
      jsonb_build_object('id','tools','name','AI tools showcase','description','Public preview of available AI tools','visible',true),
      jsonb_build_object('id','trust','name','Trust & platform information','description','Security, platform information and trust content','visible',true),
      jsonb_build_object('id','footer','name','Footer navigation','description','Footer links and contact information','visible',true)
    )
  )
)
on conflict (id) do nothing;
