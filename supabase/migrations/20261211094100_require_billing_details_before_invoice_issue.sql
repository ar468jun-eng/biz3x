insert into public.biz3x_business_details (id, display_name)
values (true, 'Biz3X')
on conflict (id) do nothing;

create or replace function private.set_invoice_billing_snapshots()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_from jsonb;
  v_to record;
  v_profile record;
  v_capture boolean := (tg_op = 'INSERT') or (tg_op = 'UPDATE' and old.status = 'draft' and new.status <> 'draft');
begin
  if not v_capture then return new; end if;

  select jsonb_strip_nulls(jsonb_build_object(
    'legal_name', legal_name, 'display_name', display_name,
    'address_line1', address_line1, 'address_line2', address_line2,
    'city', city, 'state_region', state_region, 'postal_code', postal_code,
    'country', country, 'email', email, 'phone', phone, 'website', website,
    'tax_registration_number', tax_registration_number,
    'company_registration_number', company_registration_number
  )) into v_from from public.biz3x_business_details where id = true;

  select * into v_to from public.client_billing_profiles where client_id = new.client_id;
  select business_name, full_name, email, phone into v_profile
  from public.profiles where id = new.client_id;

  new.bill_from_snapshot := coalesce(v_from, '{}'::jsonb);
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

  if new.status <> 'draft' then
    if coalesce(new.bill_from_snapshot->>'legal_name', '') = ''
       or coalesce(new.bill_from_snapshot->>'address_line1', '') = ''
       or coalesce(new.bill_from_snapshot->>'city', '') = ''
       or coalesce(new.bill_from_snapshot->>'country', '') = '' then
      raise exception 'Complete Biz3X Bill From business details before issuing an invoice.' using errcode = '23514';
    end if;
    if coalesce(new.bill_to_legal_name, '') = ''
       or coalesce(new.bill_to_address_line1, '') = ''
       or coalesce(new.bill_to_city, '') = ''
       or coalesce(new.bill_to_country, '') = '' then
      raise exception 'Complete the client billing name and address before issuing an invoice.' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_invoice_billing_snapshots on public.invoices;
create trigger trg_set_invoice_billing_snapshots
before insert or update of status on public.invoices
for each row execute function private.set_invoice_billing_snapshots();
