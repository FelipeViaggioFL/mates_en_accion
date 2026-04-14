import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";

// Edge middleware helper: keeps Supabase session cookies refreshed on every
// request. Call from `src/middleware.ts`. Without this, the auth flow we'll
// add later would see stale cookies on Server Components.
export function updateSession(request: NextRequest): NextResponse {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    env.supabaseUrl,
    env.supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Touch the auth state so that expired tokens get refreshed and the new
  // cookies ride back on the response. Safe even without an active session.
  void supabase.auth.getUser();

  return response;
}
