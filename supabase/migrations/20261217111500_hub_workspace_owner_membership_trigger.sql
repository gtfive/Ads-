create or replace function public.hub_create_owner_membership()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.hub_workspace_members (workspace_id,user_id,role,status,invited_by)
  values (new.id,new.owner_id,'owner','active',new.owner_id)
  on conflict (workspace_id,user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists hub_workspace_owner_membership on public.hub_workspaces;
create trigger hub_workspace_owner_membership
after insert on public.hub_workspaces
for each row execute function public.hub_create_owner_membership();
