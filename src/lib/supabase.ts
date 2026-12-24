import type { SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Sync is available only when the build has the Supabase values (see docs/SETUP-SYNC.md). */
export const syncConfigured = Boolean(url && key);

let client: Promise<SupabaseClient> | null = null;

/** The Supabase client, loaded on first use so the app stays light without sync. */
export function getSupabase(): Promise<SupabaseClient> | null {
  if (!syncConfigured) return null;
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url!, key!, {
      auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  );
  return client;
}
