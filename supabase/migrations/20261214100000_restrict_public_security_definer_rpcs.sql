-- Restrict SECURITY DEFINER entry points that are not intended as public RPCs.
-- Trigger execution does not require API callers to have direct EXECUTE permission;
-- this mirrors the existing restriction applied to create_rfq_message_notifications().
revoke execute on function public.assign_biz3x_business_id() from public, anon, authenticated;

-- Proposal decisions are client-authenticated operations. The function validates
-- auth.uid(), proposal ownership, sent status and active-account status.
-- Keep authenticated access while removing anonymous and PUBLIC execution.
revoke execute on function public.respond_to_proposal(uuid, text) from public, anon;
grant execute on function public.respond_to_proposal(uuid, text) to authenticated;
