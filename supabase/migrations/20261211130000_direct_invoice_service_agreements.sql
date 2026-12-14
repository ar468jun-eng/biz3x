-- Direct invoice + service agreement workflow.
-- Additive only: retain existing proposal and invoice records during transition.

create table if not exists public.service_agreements (
  id uuid primary key default gen_random_uuid(),
  agreement_number text not null unique,
  rfq_id uuid references public.client_rfqs(id) on delete restrict,
  client_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  scope_of_work text,
  currency text not null default 'USD' check (currency in ('USD','GBP','INR')),
  monthly_amount numeric(12,2) not null check (monthly_amount > 0),
  contract_total numeric(12,2) generated always as (monthly_amount * duration_months) stored,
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
  constraint service_agreement_activation_dates_check
    check ((status not in ('active','completed')) or (start_date is not null and end_date is not null and activated_at is not null))
);

alter table public.invoices
  add column if not exists agreement_id uuid references public.service_agreements(id) on delete restrict,
  add column if not exists rfq_id uuid references public.client_rfqs(id) on delete restrict,
  add column if not exists invoice_kind text not null default 'standard'
    check (invoice_kind in ('standard','initial','monthly','full_advance','final')),
  add column if not exists billing_period_start date,
  add column if not exists billing_period_end date,
  add column if not exists sequence_no integer not null default 1 check (sequence_no > 0);

create index if not exists service_agreements_client_created_idx
  on public.service_agreements(client_id, created_at desc);
create index if not exists service_agreements_rfq_idx
  on public.service_agreements(rfq_id);
create index if not exists invoices_agreement_period_idx
  on public.invoices(agreement_id, sequence_no);

alter table public.service_agreements enable row level security;

drop policy if exists "active_clients_and_staff_read_service_agreements" on public.service_agreements;
create policy "active_clients_and_staff_read_service_agreements"
  on public.service_agreements for select to authenticated
  using (
    (client_id = (select auth.uid()) and (select private.is_biz3x_active_user()))
    or (select private.is_biz3x_staff())
  );

drop policy if exists "staff_insert_service_agreements" on public.service_agreements;
create policy "staff_insert_service_agreements"
  on public.service_agreements for insert to authenticated
  with check ((select private.is_biz3x_staff()));

drop policy if exists "staff_update_service_agreements" on public.service_agreements;
create policy "staff_update_service_agreements"
  on public.service_agreements for update to authenticated
  using ((select private.is_biz3x_staff()))
  with check ((select private.is_biz3x_staff()));

create or replace function public.client_accept_service_agreement(
  target_agreement_id uuid,
  selected_payment_choice text
) returns boolean
language plpgsql
security definer
set search_path = public, private
as $$
declare
  changed integer;
begin
  if selected_payment_choice not in ('monthly','full_advance') then
    raise exception 'Choose monthly payment or full advance payment';
  end if;

  update public.service_agreements
     set payment_choice = selected_payment_choice,
         status = 'accepted',
         accepted_at = now(),
         updated_at = now()
   where id = target_agreement_id
     and client_id = auth.uid()
     and status = 'sent'
     and (select private.is_biz3x_active_user());

  get diagnostics changed = row_count;
  return changed = 1;
end;
$$;

revoke all on function public.client_accept_service_agreement(uuid,text) from public, anon;
grant execute on function public.client_accept_service_agreement(uuid,text) to authenticated;

comment on table public.service_agreements is
  'Service agreements generated from client RFQs. Client selects monthly or full-advance payment when accepting.';
comment on column public.invoices.issued_at is
  'Invoice issue date. For the paid/activation invoice, this is set to the payment verification date.';
