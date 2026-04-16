import "server-only";

import { getServerSupabase } from "@/lib/supabase/server";

export interface GroupRow {
  id: string;
  name: string;
  slug: string;
  invite_code: string;
  created_by: string | null;
  created_at: string;
}

export interface GroupMemberRow {
  id: string;
  group_id: string;
  user_id: string;
  role: "admin" | "member";
  display_name: string | null;
  created_at: string;
}

export interface GroupMemberWithProfile extends GroupMemberRow {
  profiles: { display_name: string } | null;
}

export async function getUserGroups(userId: string): Promise<GroupRow[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("group_members")
    .select("group_id, groups(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Error cargando grupos: ${error.message}`);

  return (data ?? [])
    .map((row: unknown) => (row as { groups: GroupRow }).groups)
    .filter(Boolean);
}

export async function getGroupBySlug(slug: string): Promise<GroupRow | null> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("groups")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(`Error cargando grupo: ${error.message}`);
  return data as GroupRow | null;
}

export async function getGroupByInviteCode(code: string): Promise<GroupRow | null> {
  const supabase = getServerSupabase();
  // Use a SECURITY DEFINER function to bypass RLS — the user may not be a member yet.
  const { data, error } = await supabase
    .rpc("lookup_group_by_invite", { code })
    .maybeSingle();

  if (error || !data) return null;
  return data as unknown as GroupRow;
}

export async function isGroupMember(groupId: string, userId: string): Promise<boolean> {
  const supabase = getServerSupabase();
  const { data } = await supabase
    .from("group_members")
    .select("id")
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .maybeSingle();

  return data !== null;
}

export async function getGroupMembers(groupId: string): Promise<GroupMemberWithProfile[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("group_members")
    .select("*, profiles:user_id(display_name)")
    .eq("group_id", groupId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Error cargando miembros: ${error.message}`);
  return (data ?? []) as unknown as GroupMemberWithProfile[];
}

// Get the display name for a user within a group context.
// Priority: group_members.display_name > profiles.display_name
export async function getMemberDisplayName(
  groupId: string,
  userId: string,
): Promise<string> {
  const supabase = getServerSupabase();
  const { data } = await supabase
    .from("group_members")
    .select("display_name, profiles:user_id(display_name)")
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return "anon";
  const row = data as unknown as GroupMemberWithProfile;
  return row.display_name ?? row.profiles?.display_name ?? "anon";
}

// Generate a URL-safe slug from a group name
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}
