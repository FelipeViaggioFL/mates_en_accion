"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedClient } from "@/lib/identity";

function requireField(formData: FormData, key: string): string {
  const raw = formData.get(key);
  if (typeof raw !== "string" || raw.trim().length === 0) {
    throw new Error(`Campo obligatorio: ${key}`);
  }
  return raw.trim();
}

function optionalField(formData: FormData, key: string): string | null {
  const raw = formData.get(key);
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length === 0 ? null : trimmed;
}

// ---------- create hangout ------------------------------------------------

export async function createHangoutAction(formData: FormData): Promise<void> {
  const groupId = requireField(formData, "group_id");
  const groupSlug = requireField(formData, "group_slug");
  const name = requireField(formData, "name");
  const date = requireField(formData, "date");
  const description = optionalField(formData, "description");
  const location = optionalField(formData, "location");

  const { supabase } = await getAuthenticatedClient();

  const { data, error } = await supabase
    .from("hangouts")
    .insert({ group_id: groupId, name, date, description, location })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`No se pudo crear la juntada: ${error?.message ?? "unknown"}`);
  }

  revalidatePath(`/groups/${groupSlug}/juntadas`);
  redirect(`/groups/${groupSlug}/juntadas/${data.id}`);
}

// ---------- mark attendance ----------------------------------------------

export async function upsertAttendanceAction(formData: FormData): Promise<void> {
  const hangoutId = requireField(formData, "hangout_id");
  const groupSlug = requireField(formData, "group_slug");
  const attended = formData.get("attended") === "yes";
  const excuse = attended ? null : optionalField(formData, "excuse");

  const { supabase, user } = await getAuthenticatedClient();

  const { error } = await supabase
    .from("attendance")
    .upsert(
      {
        hangout_id: hangoutId,
        user_id: user.id,
        attended,
        excuse,
      },
      { onConflict: "hangout_id,user_id" },
    );

  if (error) {
    throw new Error(`No se pudo registrar asistencia: ${error.message}`);
  }

  revalidatePath(`/groups/${groupSlug}/juntadas/${hangoutId}`);
}

// ---------- vote on excuse ------------------------------------------------

export async function voteExcuseAction(formData: FormData): Promise<void> {
  const attendanceId = requireField(formData, "attendance_id");
  const hangoutId = requireField(formData, "hangout_id");
  const groupSlug = requireField(formData, "group_slug");
  const isJustified = formData.get("vote") === "justified";

  const { supabase, user } = await getAuthenticatedClient();

  const { error } = await supabase
    .from("excuse_votes")
    .upsert(
      {
        attendance_id: attendanceId,
        user_id: user.id,
        is_justified: isJustified,
      },
      { onConflict: "attendance_id,user_id" },
    );

  if (error) {
    throw new Error(`No se pudo votar: ${error.message}`);
  }

  revalidatePath(`/groups/${groupSlug}/juntadas/${hangoutId}`);
}
