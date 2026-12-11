alter table public.invoices
  add column if not exists service_name text,
  add column if not exists monthly_rate numeric(14,2),
  add column if not exists subscription_months integer,
  add column if not exists subscription_discount_percent numeric(5,2) not null default 0,
  add column if not exists subscription_discount_amount numeric(14,2) not null default 0,
  add column if not exists payment_option text,
  add column if not exists service_period_start date,
  add column if not exists service_period_end date,
  add column if not exists billing_basis text;

alter table public.invoices
  add constraint invoices_subscription_months_check
  check (subscription_months is null or subscription_months in (3,6,12)) not valid;

alter table public.invoices
  add constraint invoices_payment_option_check
  check (payment_option is null or payment_option in ('monthly','full_advance')) not valid;

comment on column public.invoices.monthly_rate is 'Agreed monthly subscription fee before term calculation.';
comment on column public.invoices.subscription_months is 'Selected commitment term: 3, 6, or 12 consecutive months.';
comment on column public.invoices.subscription_discount_percent is '12-month prepaid discount percentage; 10% only for full advance.';
comment on column public.invoices.subscription_discount_amount is 'Absolute discount deducted from the 12-month prepaid amount.';
comment on column public.invoices.payment_option is 'monthly or full_advance subscription payment selection.';
comment on column public.invoices.billing_basis is 'Recurring monthly subscription or one-time service billing basis.';