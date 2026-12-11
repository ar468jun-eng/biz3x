alter table public.service_agreements
  add column if not exists email_sent_at timestamptz,
  add column if not exists email_last_error text;
alter table public.invoices
  add column if not exists email_last_error text;
alter table public.email_delivery_logs
  add column if not exists related_agreement_id uuid references public.service_agreements(id) on delete set null,
  add column if not exists attachment_path text;
create index if not exists email_delivery_logs_related_agreement_idx
  on public.email_delivery_logs(related_agreement_id, created_at desc)
  where related_agreement_id is not null;
create unique index if not exists email_delivery_logs_idempotency_unique
  on public.email_delivery_logs(idempotency_key)
  where idempotency_key is not null;
