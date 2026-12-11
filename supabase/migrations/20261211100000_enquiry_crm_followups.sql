-- Enquiry CRM improvements: retain structured website form data and support follow-up workflow.
-- Additive only; existing enquiry and client records are preserved.

alter table public.enquiries
  add column if not exists request_type text not null default 'general',
  add column if not exists expected_start_date date,
  add column if not exists consultation_or_target_date date,
  add column if not exists estimated_budget text,
  add column if not exists source_url text,
  add column if not exists admin_notes text,
  add column if not exists follow_up_at timestamptz;

alter table public.enquiries
  drop constraint if exists enquiries_status_check;

alter table public.enquiries
  add constraint enquiries_status_check
  check (status = any (array['new','contacted','follow_up','in_progress','converted','not_interested','closed']::text[]));
