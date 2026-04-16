import "server-only";

import { getServerSupabase } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

export interface CurrentUser {
  id: string;
  displayName: string;
}

type ServerSupabase = ReturnType<typeof getServerSupabase>;

// Returns the authenticated user with their profile display name.
// Returns null if not logged in.
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .single();

  return {
    id: user.id,
    displayName: (profile?.display_name as string) ?? user.email?.split("@")[0] ?? "anon",
  };
}

// Lightweight version — just the user ID. Throws if not authenticated.
export async function requireUserId(): Promise<string> {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");
  return user.id;
}

// Returns both the authenticated Supabase client AND the user.
// Use this in server actions so the SAME client instance handles auth and DB ops.
export async function getAuthenticatedClient(): Promise<{ supabase: ServerSupabase; user: User }> {
  const supabase = getServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");
  return { supabase, user };
}
