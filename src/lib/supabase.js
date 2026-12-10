import { createClient } from "@supabase/supabase-js";

// Vite embeds VITE_* variables at build time. Keep the public project
// coordinates as a safe fallback so a Preview build cannot silently ship
// with a null client when Cloudflare's Preview build variables are missing.
// This is a Supabase publishable/legacy anon key only; never use a secret key here.
const PROJECT_URL = "https://litmgicgzhcuoebuljdp.supabase.co";
const PROJECT_PUBLISHABLE_KEY = "sb_publishable_WtBLNDw3KTVVWjiwzyBDYA_qnW-PtGo";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL?.trim() || PROJECT_URL;
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  PROJECT_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  console.error("Biz3X Supabase configuration is unavailable.");
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    flowType: "pkce",
  },
});
