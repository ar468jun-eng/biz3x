-- Suspended and invited accounts may inspect their own profile status,
-- but cannot continue using client data workflows with an old session.
create or replace function private.is_biz3x_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.account_status = 'active'
  );
$$;

revoke all on function private.is_biz3x_active_user() from public, anon;
grant execute on function private.is_biz3x_active_user() to authenticated;

drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own"
on public.profiles for update to authenticated
using (id = (select auth.uid()) and (select private.is_biz3x_active_user()))
with check (id = (select auth.uid()) and (select private.is_biz3x_active_user()));

drop policy if exists "client_read_own_or_staff_read_all_enquiries" on public.enquiries;
create policy "active_client_or_staff_read_enquiries"
on public.enquiries for select to authenticated
using (
  (client_id = (select auth.uid()) and (select private.is_biz3x_active_user()))
  or (select private.is_biz3x_staff())
);

drop policy if exists "public_and_client_submit_enquiry" on public.enquiries;
create policy "public_and_active_client_submit_enquiry"
on public.enquiries for insert to anon, authenticated
with check (
  status = 'new'
  and assigned_to is null
  and (
    client_id is null
    or (
      auth.uid() is not null
      and client_id = (select auth.uid())
      and (select private.is_biz3x_active_user())
    )
  )
);

drop policy if exists "client_or_staff_read_proposals" on public.proposals;
create policy "active_client_or_staff_read_proposals"
on public.proposals for select to authenticated
using (
  (client_id = (select auth.uid()) and (select private.is_biz3x_active_user()))
  or (select private.is_biz3x_staff())
);

drop policy if exists "client_or_staff_read_invoices" on public.invoices;
create policy "active_client_or_staff_read_invoices"
on public.invoices for select to authenticated
using (
  (client_id = (select auth.uid()) and (select private.is_biz3x_active_user()))
  or (select private.is_biz3x_staff())
);

drop policy if exists "client_or_staff_read_payments" on public.payments;
create policy "active_client_or_staff_read_payments"
on public.payments for select to authenticated
using (
  (client_id = (select auth.uid()) and (select private.is_biz3x_active_user()))
  or (select private.is_biz3x_staff())
);

drop policy if exists "client_or_staff_submit_payments" on public.payments;
create policy "active_client_or_staff_submit_payments"
on public.payments for insert to authenticated
with check (
  (
    client_id = (select auth.uid())
    and (select private.is_biz3x_active_user())
    and status = 'submitted'
    and verified_by is null
    and verified_at is null
  )
  or (select private.is_biz3x_staff())
);
