create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
create or replace function private.hub_is_workspace_member(target_workspace uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.hub_workspace_members m where m.workspace_id=target_workspace and m.user_id=auth.uid() and m.status='active'); $$;
create or replace function private.hub_is_workspace_owner(target_workspace uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.hub_workspaces w where w.id=target_workspace and w.owner_id=auth.uid()); $$;
grant execute on function private.hub_is_workspace_member(uuid) to authenticated;
grant execute on function private.hub_is_workspace_owner(uuid) to authenticated;
create or replace function private.hub_create_owner_membership()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
 insert into public.hub_workspace_members (workspace_id,user_id,role,status,invited_by)
 values (new.id,new.owner_id,'owner','active',new.owner_id)
 on conflict (workspace_id,user_id) do nothing;
 return new;
end;
$$;
revoke all on function private.hub_create_owner_membership() from public, anon, authenticated;
drop policy if exists "Workspace members can view their workspaces" on public.hub_workspaces;
create policy "Workspace members can view their workspaces" on public.hub_workspaces for select
using (owner_id=auth.uid() or private.hub_is_workspace_member(id));
drop policy if exists "Members can view workspace membership" on public.hub_workspace_members;
create policy "Members can view workspace membership" on public.hub_workspace_members for select to authenticated
using (user_id=auth.uid() or private.hub_is_workspace_member(workspace_id) or private.hub_is_workspace_owner(workspace_id));
drop policy if exists "Workspace owners can add members" on public.hub_workspace_members;
create policy "Workspace owners can add members" on public.hub_workspace_members for insert to authenticated
with check (private.hub_is_workspace_owner(workspace_id) and invited_by=auth.uid());
drop policy if exists "Workspace owners can update members" on public.hub_workspace_members;
create policy "Workspace owners can update members" on public.hub_workspace_members for update to authenticated
using (private.hub_is_workspace_owner(workspace_id)) with check (private.hub_is_workspace_owner(workspace_id));
drop policy if exists "Workspace owners can remove members" on public.hub_workspace_members;
create policy "Workspace owners can remove members" on public.hub_workspace_members for delete to authenticated
using (private.hub_is_workspace_owner(workspace_id));
drop trigger if exists hub_workspace_owner_membership on public.hub_workspaces;
create trigger hub_workspace_owner_membership after insert on public.hub_workspaces
for each row execute function private.hub_create_owner_membership();
drop function if exists public.hub_is_workspace_member(uuid);
drop function if exists public.hub_is_workspace_owner(uuid);
drop function if exists public.hub_create_owner_membership();
