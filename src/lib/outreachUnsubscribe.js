/**
 * Create a recipient-specific, one-click unsubscribe URL for a Biz3X outreach email.
 *
 * Call this before sending. A 409 response means the recipient is already suppressed:
 * do not send to that address. Include the returned URL in the email footer.
 */
export async function createOutreachUnsubscribeUrl(supabase, email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) throw new Error("Recipient email is required.");

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session?.access_token) throw new Error("An authenticated Biz3X admin session is required.");

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!supabaseUrl) throw new Error("Supabase URL is not configured.");

  const response = await fetch(`${supabaseUrl}/functions/v1/outreach-unsubscribe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
      apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ email: normalizedEmail }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || "Could not create an unsubscribe link.");
    error.status = response.status;
    throw error;
  }
  if (!result.unsubscribe_url) throw new Error("Unsubscribe link was not returned.");
  return result.unsubscribe_url;
}

export function outreachEmailFooter(unsubscribeUrl) {
  if (!unsubscribeUrl) throw new Error("A working unsubscribe URL is required.");
  return `If you would prefer not to receive further marketing emails from Biz3X, you can unsubscribe instantly here: ${unsubscribeUrl}

Biz3X
Remote Operations | Digital Solutions | Growth
Block-9, Meerpet, Hyderabad, India 500097`;
}
