import { createBrowserClient } from "@supabase/ssr";
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  isSupabaseConfigured,
  PLACEHOLDER_SUPABASE_URL,
  PLACEHOLDER_SUPABASE_ANON_KEY,
  notConfiguredFetch,
} from "./config";

export function createClient() {
  if (isSupabaseConfigured) {
    return createBrowserClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
  }
  // Placeholder client: lets pages prerender and render without Supabase settings.
  // All requests fail with a "Supabase is not configured" error.
  return createBrowserClient(PLACEHOLDER_SUPABASE_URL, PLACEHOLDER_SUPABASE_ANON_KEY, {
    global: { fetch: notConfiguredFetch },
    isSingleton: false,
  });
}
