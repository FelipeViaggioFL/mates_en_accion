import "server-only";

import { getServerSupabase } from "@/lib/supabase/server";
import type { AttendanceRow, ExcuseVoteRow, HangoutRow } from "@/lib/types";

// All read queries for the Juntadas module live here so pages stay thin.
// Each function returns plain data or throws — error UIs live at the call site.
//
// We cast query results to our Row types (see `src/lib/types.ts`). This is
// the single boundary where untyped Supabase rows enter our app; after this,
// the rest of the module is fully typed.

export async function listHangouts(): Promise<HangoutRow[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("hangouts")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    throw new Error(`Error cargando juntadas: ${error.message}`);
  }
  return (data ?? []) as HangoutRow[];
}

export interface HangoutDetail {
  hangout: HangoutRow;
  attendance: AttendanceRow[];
  votesByAttendance: Record<string, ExcuseVoteRow[]>;
}

export async function getHangoutDetail(
  hangoutId: string,
): Promise<HangoutDetail | null> {
  const supabase = getServerSupabase();

  const { data: hangoutData, error: hangoutErr } = await supabase
    .from("hangouts")
    .select("*")
    .eq("id", hangoutId)
    .maybeSingle();

  if (hangoutErr) throw new Error(`Error cargando juntada: ${hangoutErr.message}`);
  if (!hangoutData) return null;
  const hangout = hangoutData as HangoutRow;

  const { data: attendanceData, error: attErr } = await supabase
    .from("attendance")
    .select("*")
    .eq("hangout_id", hangoutId)
    .order("created_at", { ascending: true });

  if (attErr) throw new Error(`Error cargando asistencia: ${attErr.message}`);
  const attendance = (attendanceData ?? []) as AttendanceRow[];

  const attendanceIds = attendance.map((a) => a.id);

  let votes: ExcuseVoteRow[] = [];
  if (attendanceIds.length > 0) {
    const { data: voteRows, error: votesErr } = await supabase
      .from("excuse_votes")
      .select("*")
      .in("attendance_id", attendanceIds);
    if (votesErr) throw new Error(`Error cargando votos: ${votesErr.message}`);
    votes = (voteRows ?? []) as ExcuseVoteRow[];
  }

  const votesByAttendance: Record<string, ExcuseVoteRow[]> = {};
  for (const v of votes) {
    const bucket = votesByAttendance[v.attendance_id] ?? [];
    bucket.push(v);
    votesByAttendance[v.attendance_id] = bucket;
  }

  return { hangout, attendance, votesByAttendance };
}
