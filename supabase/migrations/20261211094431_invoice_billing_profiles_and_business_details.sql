create table if not exists public.biz3x_business_details (
  id boolean primary key default true check (id = true),
  legal_name text,
  display_name text not null default 'Biz3X',
  address_line1 text,
  address_line2 text,
  city text,
  state_region text,
  postal_code text,
  country text,
  email text,
  phone text,
  website text,
  tax_registration_number text,
  company_registration_number text,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_billing_profiles (
  client_id uuid primary key references public.profiles(id) on delete cascade,
  legal_business_name text,
  attention_to text,
  billing_email text,
  billing_phone text,
  address_line1 text,
  address_line2 text,
  city text,
  state_region text,
  postal_code text,
  country text,
  tax_registration_number text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.invoices
  add column if not exists bill_from_snapshot jsonb,
  add column if not exists bill_to_legal_name text,
  add column if not exists bill_to_attention_to text,
  add column if not exists bill_to_email text,
  add column if not exists bill_to_phone text,
  add column if not exists bill_to_address_line1 text,
  add column if not exists bill_to_address_line2 text,
  add column if not exists bill_to_city text,
  add column if not exists bill_to_state_region text,
  add column if not exists bill_to_postal_code text,
  add column if not exists bill_to_country text,
  add column if not exists bill_to_tax_registration_number text;

create index if not exists idx_client_billing_profiles_client_id on public.client_billing_profiles(client_id);

alter table public.biz3x_business_details enable row level security;
alter table public.client_billing_profiles enable row level security;

drop policy if exists biz3x_details_staff_read on public.biz3x_business_details;
create policy biz3x_details_staff_read on public.biz3x_business_details
for select to authenticated using ((select private.is_biz3x_staff()));

drop policy if exists biz3x_details_owner_manage on public.biz3x_business_details;
create policy biz3x_details_owner_manage on public.biz3x_business_details
for all to authenticated
using ((select private.is_biz3x_owner()))
with check ((select private.is_biz3x_owner()));

drop policy if exists client_billing_profile_read_own_or_staff on public.client_billing_profiles;
create policy client_billing_profile_read_own_or_staff on public.client_billing_profiles
for select to authenticated
using (client_id = (select auth.uid()) or (select private.is_biz3x_staff()));

drop policy if exists client_billing_profile_insert_own_or_staff on public.client_billing_profiles;
create policy client_billing_profile_insert_own_or_staff on public.client_billing_profiles
for insert to authenticated
with check (((client_id = (select auth.uid()) and (select private.is_biz3x_active_user())) or (select private.is_biz3x_staff())));

drop policy if exists client_billing_profile_update_own_or_staff on public.client_billing_profiles;
create policy client_billing_profile_update_own_or_staff on public.client_billing_profiles
for update to authenticated
using (client_id = (select auth.uid()) or (select private.is_biz3x_staff()))
with check (((client_id = (select auth.uid()) and (select private.is_biz3x_active_user())) or (select private.is_biz3x_staff())));

grant select, insert, update on public.biz3x_business_details to authenticated;
grant select, insert, update on public.client_billing_profiles to authenticated;
grant select on public.biz3x_business_details to service_role;
grant select, insert, update on public.client_billing_profiles to service_role;
grant select, insert, update on public.invoices to authenticated;

create or replace function private.set_invoice_billing_snapshots()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare v_from jsonb; v_to record; v_profile record;
begin
  select jsonb_strip_nulls(jsonb_build_object(
    'legal_name', legal_name, 'display_name', display_name,
    'address_line1', address_line1, 'address_line2', address_line2,
    'city', city, 'state_region', state_region, 'postal_code', postal_code,
    'country', country, 'email', email, 'phone', phone, 'website', website,
    'tax_registration_number', tax_registration_number,
    'company_registration_number', company_registration_number
  )) into v_from from public.biz3x_business_details where id = true;
  new.bill_from_snapshot := coalesce(v_from, '{}'::jsonb);
  select * into v_to from public.client_billing_profiles where client_id = new.client_id;
  select business_name, full_name, email, phone into v_profile from public.profiles where id = new.client_id;
  new.bill_to_legal_name := coalesce(v_to.legal_business_name, v_profile.business_name, v_profile.full_name);
  new.bill_to_attention_to := v_to.attention_to;
  new.bill_to_email := coalesce(v_to.billing_email, v_profile.email);
  new.bill_to_phone := coalesce(v_to.billing_phone, v_profile.phone);
  new.bill_to_address_line1 := v_to.address_line1;
  new.bill_to_address_line2 := v_to.address_line2;
  new.bill_to_city := v_to.city;
  new.bill_to_state_region := v_to.state_region;
  new.bill_to_postal_code := v_to.postal_code;
  new.bill_to_country := v_to.country;
  new.bill_to_tax_registration_number := v_to.tax_registration_number;
  return new;
end;
$$;

drop trigger if exists trg_set_invoice_billing_snapshots on public.invoices;
create trigger trg_set_invoice_billing_snapshots before insert on public.invoices
for each row execute function private.set_invoice_billing_snapshots();

comment on table public.biz3x_business_details is 'Single authoritative Bill From identity used for Biz3X invoices.';
comment on table public.client_billing_profiles is 'Client-maintained authoritative billing identity and address used when new invoices are created.';
comment on column public.invoices.bill_from_snapshot is 'Bill From business details captured when the invoice is created.';
comment on column public.invoices.bill_to_legal_name is 'Bill To legal/business name captured at invoice creation.';
comment on column public.invoices.bill_to_address_line1 is 'Bill To billing address captured at invoice creation.';
