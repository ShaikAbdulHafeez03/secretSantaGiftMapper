import { createClient } from "@supabase/supabase-js";

// Publishable key — safe to ship in the client. Override via .env if you
// point the app at your own Supabase project.
const url = import.meta.env.VITE_SUPABASE_URL || "https://babkxetuttquolouxwyp.supabase.co";
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_gtMqHriS9RKVaMY_zKPE4g_F4NEyAg3";

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});
