-- Keep the privileged team-management implementation out of the exposed API schema.
-- The public RPC remains as an invoker wrapper for backward compatibility.
create or replace function private.owner_update_team_member(
  target_user_id uuid,
  new_role text,
  new_status text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_role text;
  old_profile public.profiles%rowtype;
begin
  select p.role into actor_role
  from public.profiles p
  where p.id = (select auth.uid())
    and p.account_status = 'active';

  if actor_role is distinct from 'owner' then
    raise exception 'Only an active Owner can manage team access';
  end if;
  if target_user_id is null or target_user_id = (select auth.uid()) then
    raise exception 'You cannot change your own role or account status';
  end if;
  if new_role is null or new_role not in ('owner','admin','sales','client') then
    raise exception 'Invalid role';
  end if;
  if new_status is null or new_status not in ('active','suspended','invited') then
    raise exception 'Invalid account status';
  end if;

  select * into old_profile
  from public.profiles
  where id = target_user_id
  for update;

  if not found then
    raise exception 'Team member not found';
  end if;

  update public.profiles
  set role = new_role, account_status = new_status, updated_at = now()
  where id = target_user_id;

  insert into public.audit_logs(actor_id, action, table_name, record_id, old_data, new_data)
  values (
    (select auth.uid()),
    'team_access_updated',
    'profiles',
    target_user_id::text,
    jsonb_build_object('role', old_profile.role, 'account_status', old_profile.account_status),
    jsonb_build_object('role', new_role, 'account_status', new_status)
  );
end;
$$;

revoke all on function private.owner_update_team_member(uuid,text,text) from public, anon;
grant execute on function private.owner_update_team_member(uuid,text,text) to authenticated;

create or replace function public.owner_update_team_member(
  target_user_id uuid,
  new_role text,
  new_status text
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform private.owner_update_team_member(target_user_id, new_role, new_status);
end;
$$;

revoke all on function public.owner_update_team_member(uuid,text,text) from public, anon;
grant execute on function public.owner_update_team_member(uuid,text,text) to authenticated;
