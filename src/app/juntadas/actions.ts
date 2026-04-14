"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";
import { getCurrentMemberName } from "@/lib/identity";
import { normalizeName } from "@/lib/format";

// ---------- helpers -------------------------------------------------------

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

function resolveMemberName(formData: FormData): string {
  // Prefer the cookie identity; fall back to whatever was typed in the form.
  // Either way, normalize before touching the DB.
  const cookieName = getCurrentMemberName();
  if (cookieName) return cookieName;
  const raw = formData.get("member_name");
  if (typeof raw !== "string") throw new Error("Falta el nombre");
  const normalized = normalizeName(raw);
  if (normalized.length === 0) throw new Error("Falta el nombre");
  return normalized;
}

// ---------- create hangout ------------------------------------------------

export async function createHangoutAction(formData: FormData): Promise<void> {
  const name = requireField(formData, "name");
  const date = requireField(formData, "date");
  const description = optionalField(formData, "description");
  const location = optionalField(formData, "location");

  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("hangouts")
    .insert({ name, date, description, location })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`No se pudo crear la juntada: ${error?.message ?? "unknown"}`);
  }

  revalidatePath("/juntadas");
  redirect(`/juntadas/${data.id}`);
}

// ---------- mark attendance ----------------------------------------------

export async function upsertAttendanceAction(formData: FormData): Promise<void> {
  const hangoutId = requireField(formData, "hangout_id");
  const memberName = resolveMemberName(formData);
  const attended = formData.get("attended") === "yes";
  const excuse = attended ? null : optionalField(formData, "excuse");

  const supabase = getServerSupabase();
  const { error } = await supabase
    .from("attendance")
    .upsert(
      {
        hangout_id: hangoutId,
        member_name: memberName,
        attended,
        excuse,
      },
      { onConflict: "hangout_id,member_name" },
    );

  if (error) {
    throw new Error(`No se pudo registrar asistencia: ${error.message}`);
  }

  revalidatePath(`/juntadas/${hangoutId}`);
}

// ---------- vote on excuse ------------------------------------------------

export async function voteExcuseAction(formData: FormData): Promise<void> {
  const attendanceId = requireField(formData, "attendance_id");
  const hangoutId = requireField(formData, "hangout_id");
  const voterName = resolveMemberName(formData);
  const isJustified = formData.get("vote") === "justified";

  const supabase = getServerSupabase();
  const { error } = await supabase
    .from("excuse_votes")
    .upsert(
      {
        attendance_id: attendanceId,
        voter_name: voterName,
        is_justified: isJustified,
      },
      { onConflict: "attendance_id,voter_name" },
    );

  if (error) {
    throw new Error(`No se pudo votar: ${error.message}`);
  }

  revalidatePath(`/juntadas/${hangoutId}`);
}
