"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedClient } from "@/lib/identity";
import { generateSlug } from "@/lib/groups";

export async function createGroupAction(formData: FormData): Promise<void> {
  const name = (formData.get("name") as string | null)?.trim();
  if (!name || name.length === 0) throw new Error("El nombre del grupo es obligatorio");

  const { supabase, user } = await getAuthenticatedClient();
  const baseSlug = generateSlug(name);
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  // Create the group
  const { data: group, error: groupErr } = await supabase
    .from("groups")
    .insert({ name, slug, created_by: user.id })
    .select("id, slug")
    .single();

  if (groupErr || !group) {
    throw new Error(`No se pudo crear el grupo: ${groupErr?.message ?? "unknown"}`);
  }

  // Add the creator as admin
  const { error: memberErr } = await supabase
    .from("group_members")
    .insert({ group_id: group.id, user_id: user.id, role: "admin" });

  if (memberErr) {
    throw new Error(`No se pudo agregar como admin: ${memberErr.message}`);
  }

  revalidatePath("/groups");
  redirect(`/groups/${group.slug}`);
}

export async function joinGroupAction(formData: FormData): Promise<void> {
  const inviteCode = (formData.get("invite_code") as string | null)?.trim();
  if (!inviteCode) throw new Error("El código de invitación es obligatorio");

  const { supabase, user } = await getAuthenticatedClient();

  // Use RPC to bypass RLS — the user may not be a member yet
  const { data: group, error: groupErr } = await supabase
    .rpc("lookup_group_by_invite", { code: inviteCode })
    .maybeSingle();

  if (groupErr || !group) {
    throw new Error("Código de invitación inválido");
  }

  // Check if already a member
  const { data: existing } = await supabase
    .from("group_members")
    .select("id")
    .eq("group_id", group.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    redirect(`/groups/${group.slug}`);
  }

  // Join the group
  const { error: joinErr } = await supabase
    .from("group_members")
    .insert({ group_id: group.id, user_id: user.id, role: "member" });

  if (joinErr) {
    throw new Error(`No se pudo unir al grupo: ${joinErr.message}`);
  }

  revalidatePath("/groups");
  redirect(`/groups/${group.slug}`);
}
