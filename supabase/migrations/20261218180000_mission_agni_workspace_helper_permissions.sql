-- Restrict internal workspace helper execution to signed-in users.
revoke all privileges on function private.hub_is_workspace_member(uuid) from public, anon;
revoke all privileges on function private.hub_is_workspace_owner(uuid) from public, anon;
grant execute on function private.hub_is_workspace_member(uuid) to authenticated;
grant execute on function private.hub_is_workspace_owner(uuid) to authenticated;

-- Workspace rows are private to authenticated owners and members.
drop policy if exists "Workspace members can view their workspaces" on public.hub_workspaces;
create policy "Workspace members can view their workspaces"
on public.hub_workspaces
for select
to authenticated
using (
  owner_id = (select auth.uid())
  or private.hub_is_workspace_member(id)
);
