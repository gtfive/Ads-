create table if not exists public.hub_services (
  id uuid primary key default gen_random_uuid(),
  service_key text not null unique check (service_key ~ '^[a-z0-9][a-z0-9-]{1,63}$'),
  title text not null check (char_length(title) between 2 and 100),
  description text not null default '',
  category text not null check (char_length(category) between 2 and 40),
  route text not null check (route like '/%'),
  status text not null default 'planned' check (status in ('active','preview','planned','maintenance')),
  requires_auth boolean not null default true,
  sort_order integer not null default 100,
  is_listed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.hub_services enable row level security;
drop policy if exists "Anyone can view listed hub services" on public.hub_services;
create policy "Anyone can view listed hub services" on public.hub_services for select using (is_listed = true);
insert into public.hub_services (service_key,title,description,category,route,status,requires_auth,sort_order) values
('learning-discovery','Learning Discovery','Explore learning paths, practical resources and learning progress.','Learning','/learning','preview',true,10),
('career-discovery','Career Discovery','Explore career directions and skill pathways.','Learning','/career-discovery','preview',true,20),
('campaign-management','Campaign Management','Create and organise marketing campaigns and review their lifecycle.','Marketing','/campaigns','preview',true,30),
('marketing-analytics','Marketing Analytics','Review campaign performance, reporting and marketing insights.','Marketing','/analytics','preview',true,40),
('ai-studio','AI Studio','A workspace for AI-assisted content, design and creative workflows.','AI Tools','/ai-studio','planned',true,50),
('ai-assistant','AI Assistant','A central assistant for conversations, knowledge and productivity.','AI Tools','/ai-assistant','planned',true,60),
('integrations','API & Integrations','Manage approved connections, API access and platform integrations.','Platform','/integrations','planned',true,70),
('marketplace','Marketplace','Discover tools, templates and extensions for the ecosystem.','Platform','/marketplace','planned',true,80),
('business-solutions','Business Solutions','Explore business workspaces for teams, agencies and organisations.','Business','/business-solutions','preview',true,90),
('developer-center','Developer Center','Access platform documentation, API references and developer resources.','Platform','/developers','planned',true,100),
('plans-billing','Plans & Billing','Review service plans and future billing controls.','Account','/pricing','planned',true,110),
('help-support','Help & Support','Find setup guidance, service information and support resources.','Account','/support','planned',true,120)
on conflict (service_key) do update set title=excluded.title,description=excluded.description,category=excluded.category,route=excluded.route,status=excluded.status,requires_auth=excluded.requires_auth,sort_order=excluded.sort_order,updated_at=now();

create table if not exists public.hub_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.hub_workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.hub_workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','viewer')),
  status text not null default 'active' check (status in ('invited','active','suspended')),
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (workspace_id,user_id)
);
create index if not exists hub_workspaces_owner_idx on public.hub_workspaces(owner_id);
create index if not exists hub_workspace_members_user_idx on public.hub_workspace_members(user_id);
create index if not exists hub_workspace_members_workspace_idx on public.hub_workspace_members(workspace_id);

create or replace function public.hub_is_workspace_member(target_workspace uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.hub_workspace_members m where m.workspace_id=target_workspace and m.user_id=auth.uid() and m.status='active'); $$;
create or replace function public.hub_is_workspace_owner(target_workspace uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.hub_workspaces w where w.id=target_workspace and w.owner_id=auth.uid()); $$;

alter table public.hub_workspaces enable row level security;
alter table public.hub_workspace_members enable row level security;
drop policy if exists "Workspace members can view their workspaces" on public.hub_workspaces;
create policy "Workspace members can view their workspaces" on public.hub_workspaces for select using (owner_id=auth.uid() or public.hub_is_workspace_member(id));
drop policy if exists "Authenticated users can create owned workspaces" on public.hub_workspaces;
create policy "Authenticated users can create owned workspaces" on public.hub_workspaces for insert to authenticated with check (owner_id=auth.uid());
drop policy if exists "Workspace owners can update workspaces" on public.hub_workspaces;
create policy "Workspace owners can update workspaces" on public.hub_workspaces for update to authenticated using (owner_id=auth.uid()) with check (owner_id=auth.uid());
drop policy if exists "Workspace owners can delete workspaces" on public.hub_workspaces;
create policy "Workspace owners can delete workspaces" on public.hub_workspaces for delete to authenticated using (owner_id=auth.uid());
drop policy if exists "Members can view workspace membership" on public.hub_workspace_members;
create policy "Members can view workspace membership" on public.hub_workspace_members for select to authenticated using (user_id=auth.uid() or public.hub_is_workspace_member(workspace_id) or public.hub_is_workspace_owner(workspace_id));
drop policy if exists "Workspace owners can add members" on public.hub_workspace_members;
create policy "Workspace owners can add members" on public.hub_workspace_members for insert to authenticated with check (public.hub_is_workspace_owner(workspace_id) and invited_by=auth.uid());
drop policy if exists "Workspace owners can update members" on public.hub_workspace_members;
create policy "Workspace owners can update members" on public.hub_workspace_members for update to authenticated using (public.hub_is_workspace_owner(workspace_id)) with check (public.hub_is_workspace_owner(workspace_id));
drop policy if exists "Workspace owners can remove members" on public.hub_workspace_members;
create policy "Workspace owners can remove members" on public.hub_workspace_members for delete to authenticated using (public.hub_is_workspace_owner(workspace_id));
insert into public.hub_workspace_members (workspace_id,user_id,role,status,invited_by)
select w.id,w.owner_id,'owner','active',w.owner_id from public.hub_workspaces w on conflict (workspace_id,user_id) do nothing;

grant select on public.hub_services to anon, authenticated;
grant select,insert,update,delete on public.hub_workspaces to authenticated;
grant select,insert,update,delete on public.hub_workspace_members to authenticated;
grant execute on function public.hub_is_workspace_member(uuid) to authenticated;
grant execute on function public.hub_is_workspace_owner(uuid) to authenticated;
