import "server-only";

import { cookies } from "next/headers";

// We store the active member name in a cookie. No auth yet — friends type
// their name once and the cookie carries it across requests. When real auth
// lands, swap the implementation here and the callers stay the same.

const COOKIE_NAME = "bunker.member";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function getCurrentMemberName(): string | null {
  const value = cookies().get(COOKIE_NAME)?.value;
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

export function setCurrentMemberName(name: string): void {
  cookies().set(COOKIE_NAME, name.trim(), {
    path: "/",
    httpOnly: false,
    sameSite: "lax",
    maxAge: ONE_YEAR_SECONDS,
  });
}

export function clearCurrentMemberName(): void {
  cookies().delete(COOKIE_NAME);
}
