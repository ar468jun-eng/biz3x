-- Owner-only provider credential writes are brokered through the Edge Function.
-- The browser never receives Vault secret values or decrypted_secret access.
create or replace function public.put_biz3x_provider_secret(
  p_secret_id uuid,
  p_secret text,
  p_secret_name text,
  p_description text
) returns uuid
language plpgsql
security definer
set search_path=''
as $$
declare v_id uuid;
begin
  if coalesce(current_setting('request.jwt.claim.role',true),'') <> 'service_role' then
    raise exception 'service role required';
  end if;
  if p_secret is null or length(p_secret)<8 or length(p_secret)>20000 then
    raise exception 'credential payload is invalid';
  end if;
  if p_secret_id is null then
    select vault.create_secret(p_secret,p_secret_name,p_description) into v_id;
  else
    perform vault.update_secret(p_secret_id,p_secret,p_secret_name,p_description);
    v_id:=p_secret_id;
  end if;
  return v_id;
end;
$$;
revoke all on function public.put_biz3x_provider_secret(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.put_biz3x_provider_secret(uuid,text,text,text) to service_role;

-- Explicitly record the operator's preferred account for manual selection. NULL means auto-routing.
alter table public.email_provider_accounts
  add column if not exists is_manual_selectable boolean not null default true;
comment on column public.email_provider_accounts.is_manual_selectable is 'Whether staff can explicitly select this account for an email. Provider terms and category eligibility still apply.';
