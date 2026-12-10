// Supabase settings are read from NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
// When they're missing, the app still builds and renders, but every Supabase call
// returns a clear "not configured" error instead of reaching a real project.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const SUPABASE_NOT_CONFIGURED_MESSAGE =
  "Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then redeploy.";

// Placeholder values used only so the client can be created when Supabase isn't configured.
export const PLACEHOLDER_SUPABASE_URL = "https://placeholder-not-configured.supabase.co";
export const PLACEHOLDER_SUPABASE_ANON_KEY = "placeholder-anon-key-not-configured";

// A fetch replacement that never hits the network and explains what's missing.
export const notConfiguredFetch: typeof fetch = async () => {
  throw new Error(SUPABASE_NOT_CONFIGURED_MESSAGE);
};
