"use client";

import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";

// Browser-side Supabase client. Uses the publishable key, which is safe to
// expose — all access is gated by RLS policies. See server.ts for the
// rationale on not passing a `Database` generic.
type BrowserSupabase = ReturnType<typeof createBrowserClient>;

let browserClient: BrowserSupabase | null = null;

export function getBrowserSupabase(): BrowserSupabase {
  if (browserClient) return browserClient;
  browserClient = createBrowserClient(env.supabaseUrl, env.supabasePublishableKey);
  return browserClient;
}
