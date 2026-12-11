-- The notification function is invoked by the AFTER INSERT trigger only.
-- Prevent direct RPC invocation by anonymous and authenticated API clients.
revoke execute on function public.create_rfq_message_notifications() from public, anon, authenticated;
