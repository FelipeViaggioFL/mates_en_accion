import "server-only";

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

// Server-side Supabase client used by Server Components and Server Actions.
// Built on @supabase/ssr so that, once we add Supabase Auth, session cookies
// are refreshed automatically. Create a fresh instance per request — do not
// cache this across requests.
//
// We don't pass a `Database` generic here: hand-maintained Database types
// rarely match supabase-js's internal shape. Row-level typing happens in
// each module's queries.ts where results are cast to our Row interfaces.
type ServerSupabase = ReturnType<typeof createServerClient>;

export function getServerSupabase(): ServerSupabase {
  const cookieStore = cookies();

  return createServerClient(env.supabaseUrl, env.supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options: CookieOptions }[],
      ) {
        // Writing cookies from a Server Component throws — that's expected
        // when called from read-only contexts. The root middleware takes
        // care of refreshing the session cookies on every request.
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // no-op: called from a Server Component
        }
      },
    },
  });
}
