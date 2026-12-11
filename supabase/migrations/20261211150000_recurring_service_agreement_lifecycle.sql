-- Biz3X recurring service agreement lifecycle.
-- Additive: existing RFQs, proposals, invoices and payments remain intact.

create table if not exists public.service_agreements (
  id uuid primary key default gen_random_uuid(),
  agreement_number text not null unique,
  proposal_id uuid not null references public.proposals(id) on delete restrict,
  rfq_id uuid references public.client_rfqs(id) on delete restrict,
  client_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  scope_of_work text,
  currency text not null default 'USD' check (currency in ('USD','GBP','INR')),
  monthly_amount numeric(12,2) not null check (monthly_amount > 0),
  duration_months integer not null check (duration_months in (3,6,12)),
  payment_choice text check (payment_choice in ('monthly','full_advance')),
  status text not null default 'draft' check (status in ('draft','sent','accepted','active','completed','cancelled')),
  payment_instructions text,
  payment_url text,
  start_date date,
  end_date date,
  accepted_at timestamptz,
  activated_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_agreement_activation_dates_check check (
    (status not in ('active','completed')) or
    (start_date is not null and end_date is not null and activated_at is not null)
  )
);

alter table public.invoices
  add column if not exists agreement_id uuid references public.service_agreements(id) on delete restrict,
  add column if not exists rfq_id uuid references public.client_rfqs(id) on delete restrict,
  add column if not exists invoice_kind text not null default 'standard'
    check (invoice_kind in ('standard','initial','monthly','full_advance','final')),
  add column if not exists billing_period_start date,
  add column if not exists billing_period_end date,
  add column if not exists sequence_no integer not null default 1 check (sequence_no > 0);

create unique index if not exists invoices_agreement_sequence_unique
  on public.invoices(agreement_id, sequence_no) where agreement_id is not null;
create index if not exists service_agreements_client_created_idx
  on public.service_agreements(client_id, created_at desc);

alter table public.service_agreements enable row level security;
drop policy if exists "active_clients_and_staff_read_service_agreements" on public.service_agreements;
create policy "active_clients_and_staff_read_service_agreements" on public.service_agreements
for select to authenticated using (
  (client_id = (select auth.uid()) and (select private.is_biz3x_active_user()))
  or (select private.is_biz3x_staff())
);
drop policy if exists "staff_insert_service_agreements" on public.service_agreements;
create policy "staff_insert_service_agreements" on public.service_agreements
for insert to authenticated with check ((select private.is_biz3x_staff()));
drop policy if exists "staff_update_service_agreements" on public.service_agreements;
create policy "staff_update_service_agreements" on public.service_agreements
for update to authenticated using ((select private.is_biz3x_staff()))
with check ((select private.is_biz3x_staff()));

create or replace function public.client_accept_service_agreement(
  target_agreement_id uuid,
  selected_payment_choice text
) returns boolean
language plpgsql security definer set search_path = public, private
as $$
declare changed integer;
begin
  if selected_payment_choice not in ('monthly','full_advance') then
    raise exception 'Choose monthly payment or full advance payment';
  end if;
  update public.service_agreements
     set payment_choice = selected_payment_choice, status = 'accepted',
         accepted_at = now(), updated_at = now()
   where id = target_agreement_id and client_id = auth.uid()
     and status = 'sent' and (select private.is_biz3x_active_user());
  get diagnostics changed = row_count;
  return changed = 1;
end;
$$;
revoke all on function public.client_accept_service_agreement(uuid,text) from public, anon;
grant execute on function public.client_accept_service_agreement(uuid,text) to authenticated;

create or replace function public.create_agreement_initial_invoice(target_agreement_id uuid)
returns uuid
language plpgsql security definer set search_path = public, private
as $$
declare a public.service_agreements%rowtype; new_id uuid; due date;
begin
  if not (select private.is_biz3x_staff()) then raise exception 'Staff access required'; end if;
  select * into a from public.service_agreements where id=target_agreement_id for update;
  if not found or a.status <> 'accepted' or a.payment_choice is null then
    raise exception 'Agreement must be accepted before invoicing';
  end if;
  if exists(select 1 from public.invoices where agreement_id=a.id) then
    raise exception 'An initial invoice already exists for this agreement';
  end if;
  due := current_date + 7;
  insert into public.invoices(client_id,proposal_id,agreement_id,rfq_id,invoice_number,description,amount,currency,status,issued_at,due_at,created_by,payment_method,wise_payment_url,wise_payment_instructions,invoice_kind,sequence_no,billing_period_start,billing_period_end)
  values(a.client_id,a.proposal_id,a.id,a.rfq_id,
    'B3X-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)),
    a.title||' — initial service payment',
    case when a.payment_choice='full_advance' then a.monthly_amount*a.duration_months else a.monthly_amount end,
    a.currency,'sent',current_date,due,auth.uid(),'wise',a.payment_url,a.payment_instructions,
    case when a.payment_choice='full_advance' then 'full_advance' else 'initial' end,1,current_date,
    (current_date + interval '1 month' - interval '1 day')::date)
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.create_agreement_initial_invoice(uuid) from public, anon;
grant execute on function public.create_agreement_initial_invoice(uuid) to authenticated;

create or replace function public.create_next_agreement_invoice(target_agreement_id uuid)
returns uuid
language plpgsql security definer set search_path = public, private
as $$
declare a public.service_agreements%rowtype; last_invoice public.invoices%rowtype; next_seq integer; period_start date; period_end date; new_id uuid;
begin
  if not (select private.is_biz3x_staff()) then raise exception 'Staff access required'; end if;
  select * into a from public.service_agreements where id=target_agreement_id for update;
  if not found or a.status <> 'active' or a.payment_choice <> 'monthly' then
    raise exception 'Only active monthly agreements can be billed again';
  end if;
  select * into last_invoice from public.invoices where agreement_id=a.id order by sequence_no desc limit 1;
  if not found or last_invoice.status <> 'paid' then
    raise exception 'The previous billing period must be fully paid first';
  end if;
  next_seq := last_invoice.sequence_no + 1;
  if next_seq > a.duration_months then raise exception 'The agreement term is fully invoiced'; end if;
  period_start := (a.start_date + make_interval(months => next_seq-1))::date;
  period_end := (a.start_date + make_interval(months => next_seq) - interval '1 day')::date;
  if period_start > a.end_date then raise exception 'The agreement term has ended'; end if;
  insert into public.invoices(client_id,proposal_id,agreement_id,rfq_id,invoice_number,description,amount,currency,status,issued_at,due_at,created_by,payment_method,wise_payment_url,wise_payment_instructions,invoice_kind,sequence_no,billing_period_start,billing_period_end)
  values(a.client_id,a.proposal_id,a.id,a.rfq_id,
    'B3X-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)),
    a.title||' — monthly service period '||next_seq,a.monthly_amount,a.currency,'sent',current_date,current_date+7,
    auth.uid(),'wise',a.payment_url,a.payment_instructions,'monthly',next_seq,period_start,period_end)
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.create_next_agreement_invoice(uuid) from public, anon;
grant execute on function public.create_next_agreement_invoice(uuid) to authenticated;

create or replace function private.sync_agreement_after_payment()
returns trigger language plpgsql security definer set search_path = public, private
as $$
declare inv public.invoices%rowtype; total_verified numeric(12,2); ag public.service_agreements%rowtype;
begin
  if new.status <> 'verified' or old.status = 'verified' then return new; end if;
  select * into inv from public.invoices where id=new.invoice_id for update;
  if not found then return new; end if;
  select coalesce(sum(amount),0) into total_verified from public.payments
   where invoice_id=inv.id and status='verified';
  if total_verified >= inv.amount then
    update public.invoices set status='paid',paid_at=now(),paid_verified_by=new.verified_by,
      updated_at=now() where id=inv.id;
    if inv.agreement_id is not null then
      select * into ag from public.service_agreements where id=inv.agreement_id for update;
      if found and ag.status='accepted' then
        update public.service_agreements set status='active',start_date=current_date,
          end_date=(current_date + make_interval(months => ag.duration_months) - interval '1 day')::date,
          activated_at=now(),updated_at=now() where id=ag.id;
        if ag.payment_choice='monthly' and ag.duration_months > 1 then
          perform public.create_next_agreement_invoice(ag.id);
        end if;
      elsif found and ag.status='active' and ag.payment_choice='monthly'
        and inv.invoice_kind='monthly' and inv.sequence_no < ag.duration_months then
        perform public.create_next_agreement_invoice(ag.id);
      end if;
    end if;
  else
    update public.invoices set status='partially_paid',updated_at=now() where id=inv.id and status <> 'paid';
  end if;
  return new;
end;
$$;
drop trigger if exists payments_sync_agreement_after_verification on public.payments;
create trigger payments_sync_agreement_after_verification
after update of status on public.payments
for each row execute function private.sync_agreement_after_payment();

comment on table public.service_agreements is 'Client-accepted service agreements and recurring billing schedule.';
comment on column public.invoices.issued_at is 'Invoice issue date; payment verification is recorded separately in paid_at.';
