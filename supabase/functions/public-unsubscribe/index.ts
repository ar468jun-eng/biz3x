import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const allowedOrigins = new Set(["https://biz3x.pages.dev", "https://biz3x.in", "https://www.biz3x.in"]);

function corsHeaders(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://biz3x.pages.dev",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
function json(body: Record<string, unknown>, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json; charset=utf-8" },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origin not allowed." }, 403, origin);

  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim();
    const normalizedEmail = email.toLowerCase();
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Please enter a valid email address." }, 400, origin);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Unsubscribe service is missing its server configuration.");
      return json({ error: "The unsubscribe service is temporarily unavailable. Please try again shortly." }, 503, origin);
    }

    const saved = await fetch(`${supabaseUrl}/rest/v1/outreach_suppressions?on_conflict=normalized_email`, {
      method: "POST",
      headers: {
        "apikey": serviceRoleKey,
        "Authorization": `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        email,
        normalized_email: normalizedEmail,
        reason: "unsubscribe",
        source: "public_unsubscribe_form",
      }),
    });
    if (!saved.ok) {
      console.error("Failed to save unsubscribe request:", saved.status, await saved.text());
      return json({ error: "We couldn't process your request right now. Please try again shortly." }, 503, origin);
    }
    return json({
      success: true,
      message: "Your request has been received. Biz3X marketing emails and newsletters will be stopped for this address shortly.",
    }, 200, origin);
  } catch (error) {
    console.error("Public unsubscribe request failed:", error);
    return json({ error: "We couldn't process your request right now. Please try again shortly." }, 500, origin);
  }
});
