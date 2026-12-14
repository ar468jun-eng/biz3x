-- Atomic dispatch claims. A unique key and lease prevent concurrent workers
-- from dispatching the same logical message. Uncertain provider acceptance is held.
create table if not exists public.email_dispatch_claims (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  request_fingerprint text not null,
  state text not null default 'claimed'
    check (state in ('claimed','sent','uncertain','retryable_failure')),
  lease_token uuid not null,
  lease_expires_at timestamptz not null default (now() + interval '5 minutes'),
  provider_message_id text,
  last_error text,
  attempt_count integer not null default 1 check (attempt_count > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.email_dispatch_claims enable row level security;
revoke all on public.email_dispatch_claims from anon, authenticated;
grant all on public.email_dispatch_claims to service_role;

create or replace function public.claim_email_dispatch(
  p_idempotency_key text,
  p_request_fingerprint text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.email_dispatch_claims%rowtype;
  v_token uuid := gen_random_uuid();
begin
  if p_idempotency_key is null or length(p_idempotency_key) < 8 or length(p_idempotency_key) > 120
     or p_request_fingerprint is null or length(p_request_fingerprint) <> 64 then
    raise exception 'Invalid dispatch claim arguments';
  end if;
  insert into public.email_dispatch_claims(idempotency_key,request_fingerprint,lease_token)
  values (p_idempotency_key,p_request_fingerprint,v_token)
  on conflict (idempotency_key) do nothing;

  select * into v_row from public.email_dispatch_claims
  where idempotency_key=p_idempotency_key for update;

  if v_row.request_fingerprint <> p_request_fingerprint then
    return jsonb_build_object('status','conflict');
  elsif v_row.state='sent' then
    return jsonb_build_object('status','sent','provider_message_id',v_row.provider_message_id);
  elsif v_row.state='uncertain' then
    return jsonb_build_object('status','reconciliation_required');
  elsif v_row.state='claimed' and v_row.lease_expires_at > now() then
    return jsonb_build_object('status','in_progress');
  elsif v_row.state='claimed' and v_row.lease_expires_at <= now() then
    update public.email_dispatch_claims set state='uncertain', last_error='Dispatch lease expired; provider acceptance cannot be determined.', updated_at=now() where id=v_row.id;
    return jsonb_build_object('status','reconciliation_required');
  end if;

  update public.email_dispatch_claims
    set state='claimed', lease_token=v_token, lease_expires_at=now()+interval '5 minutes',
        attempt_count=attempt_count+case when v_row.lease_token=v_token then 0 else 1 end,
        updated_at=now(), last_error=null
    where id=v_row.id;
  return jsonb_build_object('status','claimed','lease_token',v_token);
end;
$$;

create or replace function public.finish_email_dispatch(
  p_idempotency_key text,
  p_lease_token uuid,
  p_state text,
  p_provider_message_id text default null,
  p_error text default null
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_state not in ('sent','uncertain','retryable_failure') then
    raise exception 'Invalid dispatch state';
  end if;
  update public.email_dispatch_claims
    set state=p_state, provider_message_id=coalesce(p_provider_message_id,provider_message_id),
        last_error=left(p_error,1000), lease_expires_at=now(),
        updated_at=now()
    where idempotency_key=p_idempotency_key and lease_token=p_lease_token and state='claimed';
  return found;
end;
$$;

revoke all on function public.claim_email_dispatch(text,text) from public, anon, authenticated;
revoke all on function public.finish_email_dispatch(text,uuid,text,text,text) from public, anon, authenticated;
grant execute on function public.claim_email_dispatch(text,text) to service_role;
grant execute on function public.finish_email_dispatch(text,uuid,text,text,text) to service_role;
