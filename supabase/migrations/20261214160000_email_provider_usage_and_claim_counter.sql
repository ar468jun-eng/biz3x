-- Provider operations: usage ledger, server-only credential writes, and safe quota reservation.
-- Operational quotas are ceilings chosen by Biz3X; provider-side limits always remain authoritative.

create table if not exists public.email_provider_usage (
  provider_account_id uuid not null references public.email_provider_accounts(id) on delete cascade,
  usage_date date not null default (now() at time zone 'utc')::date,
  usage_month date not null default date_trunc('month', now() at time zone 'utc')::date,
  reserved_count integer not null default 0 check (reserved_count >= 0),
  sent_count integer not null default 0 check (sent_count >= 0),
  failed_count integer not null default 0 check (failed_count >= 0),
  updated_at timestamptz not null default now(),
  primary key(provider_account_id, usage_date)
);
alter table public.email_provider_usage enable row level security;
revoke all on public.email_provider_usage from anon, authenticated;
grant all on public.email_provider_usage to service_role;

create table if not exists public.email_provider_usage_events (
  id uuid primary key default gen_random_uuid(),
  provider_account_id uuid not null references public.email_provider_accounts(id) on delete cascade,
  idempotency_key text not null unique,
  usage_date date not null default (now() at time zone 'utc')::date,
  usage_month date not null default date_trunc('month', now() at time zone 'utc')::date,
  state text not null check (state in ('reserved','sent','failed','uncertain')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.email_provider_usage_events enable row level security;
revoke all on public.email_provider_usage_events from anon, authenticated;
grant all on public.email_provider_usage_events to service_role;

create or replace function public.reserve_biz3x_provider_usage(
  p_provider_account_id uuid,
  p_idempotency_key text
) returns jsonb
language plpgsql security definer set search_path=''
as $$
declare
  v_account public.email_provider_accounts%rowtype;
  v_event public.email_provider_usage_events%rowtype;
  v_day date := (now() at time zone 'utc')::date;
  v_month date := date_trunc('month', now() at time zone 'utc')::date;
  v_daily integer;
  v_monthly integer;
  v_daily_limit integer;
  v_monthly_limit integer;
begin
  if auth.role() <> 'service_role' then raise exception 'service role required'; end if;
  if p_idempotency_key is null or length(p_idempotency_key)<8 or length(p_idempotency_key)>120 then
    raise exception 'invalid idempotency key';
  end if;
  select * into v_account from public.email_provider_accounts
   where id=p_provider_account_id and is_enabled=true for update;
  if not found then return jsonb_build_object('status','disabled'); end if;

  select * into v_event from public.email_provider_usage_events where idempotency_key=p_idempotency_key;
  if found then return jsonb_build_object('status',v_event.state,'duplicate',true); end if;

  insert into public.email_provider_usage(provider_account_id,usage_date,usage_month)
  values(p_provider_account_id,v_day,v_month)
  on conflict(provider_account_id,usage_date) do nothing;

  select coalesce(sum(sent_count+reserved_count),0) into v_daily
    from public.email_provider_usage where provider_account_id=p_provider_account_id and usage_date=v_day;
  select coalesce(sum(sent_count+reserved_count),0) into v_monthly
    from public.email_provider_usage where provider_account_id=p_provider_account_id and usage_month=v_month;

  v_daily_limit := case when v_account.daily_quota is null then null else floor(v_account.daily_quota*(100-v_account.safety_buffer_percent)/100.0)::integer end;
  v_monthly_limit := case when v_account.monthly_quota is null then null else floor(v_account.monthly_quota*(100-v_account.safety_buffer_percent)/100.0)::integer end;
  if v_daily_limit is not null and v_daily>=v_daily_limit then return jsonb_build_object('status','daily_quota_reached'); end if;
  if v_monthly_limit is not null and v_monthly>=v_monthly_limit then return jsonb_build_object('status','monthly_quota_reached'); end if;

  insert into public.email_provider_usage_events(provider_account_id,idempotency_key,usage_date,usage_month,state)
  values(p_provider_account_id,p_idempotency_key,v_day,v_month,'reserved');
  update public.email_provider_usage set reserved_count=reserved_count+1,updated_at=now()
   where provider_account_id=p_provider_account_id and usage_date=v_day;
  return jsonb_build_object('status','reserved');
end;
$$;

create or replace function public.finish_biz3x_provider_usage(
  p_idempotency_key text,
  p_state text
) returns boolean
language plpgsql security definer set search_path=''
as $$
declare v_event public.email_provider_usage_events%rowtype;
begin
  if auth.role() <> 'service_role' then raise exception 'service role required'; end if;
  if p_state not in ('sent','failed','uncertain') then raise exception 'invalid usage state'; end if;
  select * into v_event from public.email_provider_usage_events where idempotency_key=p_idempotency_key for update;
  if not found or v_event.state<>'reserved' then return false; end if;
  update public.email_provider_usage_events set state=p_state,updated_at=now() where id=v_event.id;
  update public.email_provider_usage
    set reserved_count=greatest(0,reserved_count-1),
        sent_count=sent_count+case when p_state in ('sent','uncertain') then 1 else 0 end,
        failed_count=failed_count+case when p_state='failed' then 1 else 0 end,
        updated_at=now()
    where provider_account_id=v_event.provider_account_id and usage_date=v_event.usage_date;
  return true;
end;
$$;

revoke all on function public.reserve_biz3x_provider_usage(uuid,text) from public,anon,authenticated;
revoke all on function public.finish_biz3x_provider_usage(text,text) from public,anon,authenticated;
grant execute on function public.reserve_biz3x_provider_usage(uuid,text) to service_role;
grant execute on function public.finish_biz3x_provider_usage(text,text) to service_role;

-- Correct the claim counter: a newly inserted claim starts at one attempt and must not be
-- incremented again in the same call. Existing retryable failures increment once per retry.
create or replace function public.claim_email_dispatch(
  p_idempotency_key text,
  p_request_fingerprint text
) returns jsonb
language plpgsql security definer set search_path=''
as $$
declare
  v_row public.email_dispatch_claims%rowtype;
  v_token uuid := gen_random_uuid();
  v_inserted boolean := false;
begin
  if p_idempotency_key is null or length(p_idempotency_key)<8 or length(p_idempotency_key)>120
     or p_request_fingerprint is null or length(p_request_fingerprint)<>64 then
    raise exception 'Invalid dispatch claim arguments';
  end if;
  insert into public.email_dispatch_claims(idempotency_key,request_fingerprint,lease_token)
  values(p_idempotency_key,p_request_fingerprint,v_token)
  on conflict(idempotency_key) do nothing
  returning true into v_inserted;

  select * into v_row from public.email_dispatch_claims
   where idempotency_key=p_idempotency_key for update;

  if v_row.request_fingerprint<>p_request_fingerprint then return jsonb_build_object('status','conflict'); end if;
  if v_row.state='sent' then return jsonb_build_object('status','sent','provider_message_id',v_row.provider_message_id); end if;
  if v_row.state='uncertain' then return jsonb_build_object('status','reconciliation_required'); end if;
  if v_row.state='claimed' and v_row.lease_expires_at>now() and not coalesce(v_inserted,false) then
    return jsonb_build_object('status','in_progress');
  end if;
  if v_row.state='claimed' and v_row.lease_expires_at<=now() then
    update public.email_dispatch_claims set state='uncertain',
      last_error='Dispatch lease expired; provider acceptance cannot be determined.',updated_at=now()
      where id=v_row.id;
    return jsonb_build_object('status','reconciliation_required');
  end if;
  update public.email_dispatch_claims set state='claimed',lease_token=v_token,
    lease_expires_at=now()+interval '5 minutes',attempt_count=attempt_count+case when coalesce(v_inserted,false) then 0 else 1 end,
    updated_at=now(),last_error=null where id=v_row.id;
  return jsonb_build_object('status','claimed','lease_token',v_token);
end;
$$;
revoke all on function public.claim_email_dispatch(text,text) from public,anon,authenticated;
grant execute on function public.claim_email_dispatch(text,text) to service_role;

comment on table public.email_provider_usage is 'Daily provider usage aggregates. Reservations are counted against operational ceilings before dispatch.';
comment on table public.email_provider_usage_events is 'Idempotent provider usage reservations and final outcomes. Uncertain outcomes count as sent to prevent quota overshoot.';
