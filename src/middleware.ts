import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Runs on every request (except the ones excluded via `matcher` below).
// Keeps Supabase session cookies fresh so that future auth flows Just Work.
export function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Skip static assets, images, and Next.js internals.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
