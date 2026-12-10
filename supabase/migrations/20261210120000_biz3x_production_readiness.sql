-- Biz3X production-readiness tuning.
-- Additive indexes and policy consolidation; existing rows are not modified or deleted.

create index if not exists invoices_created_by_idx on public.invoices(created_by);
create index if not exists invoices_proposal_id_idx on public.invoices(proposal_id);
create index if not exists payments_client_id_idx on public.payments(client_id);
create index if not exists payments_verified_by_idx on public.payments(verified_by);
create index if not exists proposals_created_by_idx on public.proposals(created_by);

-- Replace overlapping permissive policies with a single SELECT policy per table.
-- The effective client/staff access rules remain the same.
drop policy if exists "staff manage proposals" on public.proposals;
drop policy if exists "clients read own proposals" on public.proposals;

create policy "client_or_staff_read_proposals"
on public.proposals for select to authenticated
using (client_id = (select auth.uid()) or (select private.is_biz3x_staff()));

create policy "staff_insert_proposals"
on public.proposals for insert to authenticated
with check ((select private.is_biz3x_staff()));

create policy "staff_update_proposals"
on public.proposals for update to authenticated
using ((select private.is_biz3x_staff()))
with check ((select private.is_biz3x_staff()));

drop policy if exists "staff manage invoices" on public.invoices;
drop policy if exists "clients read own invoices" on public.invoices;

create policy "client_or_staff_read_invoices"
on public.invoices for select to authenticated
using (client_id = (select auth.uid()) or (select private.is_biz3x_staff()));

create policy "staff_insert_invoices"
on public.invoices for insert to authenticated
with check ((select private.is_biz3x_staff()));

create policy "staff_update_invoices"
on public.invoices for update to authenticated
using ((select private.is_biz3x_staff()))
with check ((select private.is_biz3x_staff()));

drop policy if exists "staff manage payments" on public.payments;
drop policy if exists "clients read own payments" on public.payments;
drop policy if exists "clients submit own payments" on public.payments;

create policy "client_or_staff_read_payments"
on public.payments for select to authenticated
using (client_id = (select auth.uid()) or (select private.is_biz3x_staff()));

create policy "client_or_staff_submit_payments"
on public.payments for insert to authenticated
with check (
  (
    client_id = (select auth.uid())
    and status = 'submitted'
    and verified_by is null
    and verified_at is null
  )
  or (select private.is_biz3x_staff())
);

create policy "staff_update_payments"
on public.payments for update to authenticated
using ((select private.is_biz3x_staff()))
with check ((select private.is_biz3x_staff()));

-- Centralized audit snapshots for business records. The function runs with a
-- restricted search_path and records only row changes, never auth tokens.
create or replace function private.write_biz3x_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_snapshot jsonb;
  new_snapshot jsonb;
  target_record_id text;
begin
  if tg_op = 'INSERT' then
    new_snapshot := to_jsonb(new);
    target_record_id := new.id::text;
  elsif tg_op = 'UPDATE' then
    old_snapshot := to_jsonb(old);
    new_snapshot := to_jsonb(new);
    target_record_id := new.id::text;
  else
    old_snapshot := to_jsonb(old);
    target_record_id := old.id::text;
  end if;

  insert into public.audit_logs (
    actor_id, action, table_name, record_id, old_data, new_data
  ) values (
    (select auth.uid()),
    lower(tg_op),
    tg_table_name,
    target_record_id,
    old_snapshot,
    new_snapshot
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.write_biz3x_audit_log() from public, anon, authenticated;

drop trigger if exists biz3x_audit_enquiries on public.enquiries;
create trigger biz3x_audit_enquiries
after insert or update or delete on public.enquiries
for each row execute function private.write_biz3x_audit_log();

drop trigger if exists biz3x_audit_proposals on public.proposals;
create trigger biz3x_audit_proposals
after insert or update or delete on public.proposals
for each row execute function private.write_biz3x_audit_log();

drop trigger if exists biz3x_audit_invoices on public.invoices;
create trigger biz3x_audit_invoices
after insert or update or delete on public.invoices
for each row execute function private.write_biz3x_audit_log();

drop trigger if exists biz3x_audit_payments on public.payments;
create trigger biz3x_audit_payments
after insert or update or delete on public.payments
for each row execute function private.write_biz3x_audit_log();
