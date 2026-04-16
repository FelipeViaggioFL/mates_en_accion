"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedClient } from "@/lib/identity";

export async function logPoopAction(formData: FormData): Promise<void> {
  const groupId = (formData.get("group_id") as string | null)?.trim();
  const groupSlug = (formData.get("group_slug") as string | null)?.trim();
  const bathroom = (formData.get("bathroom") as string | null)?.trim();
  const customBathroom = (formData.get("custom_bathroom") as string | null)?.trim() || null;
  const comment = (formData.get("comment") as string | null)?.trim() || null;

  if (!groupId || !groupSlug || !bathroom) {
    throw new Error("Faltan datos obligatorios");
  }

  const { supabase, user } = await getAuthenticatedClient();

  const { error } = await supabase.from("poop_logs").insert({
    group_id: groupId,
    user_id: user.id,
    bathroom,
    custom_bathroom: bathroom === "otro" ? customBathroom : null,
    comment,
  });

  if (error) {
    throw new Error(`No se pudo registrar: ${error.message}`);
  }

  revalidatePath(`/groups/${groupSlug}/ranking-bano`);
}
