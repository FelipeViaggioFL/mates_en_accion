import "server-only";

import { getServerSupabase } from "@/lib/supabase/server";
import type {
  HangoutRow,
  AttendanceWithProfile,
  ExcuseVoteRow,
} from "@/lib/types";

export async function listHangouts(groupId: string): Promise<HangoutRow[]> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("hangouts")
    .select("*")
    .eq("group_id", groupId)
    .order("date", { ascending: false });

  if (error) {
    throw new Error(`Error cargando juntadas: ${error.message}`);
  }
  return (data ?? []) as HangoutRow[];
}

export interface HangoutDetail {
  hangout: HangoutRow;
  attendance: AttendanceWithProfile[];
  votesByAttendance: Record<string, ExcuseVoteRow[]>;
}

export async function getHangoutDetail(
  hangoutId: string,
  groupId: string,
): Promise<HangoutDetail | null> {
  const supabase = getServerSupabase();

  const { data: hangoutData, error: hangoutErr } = await supabase
    .from("hangouts")
    .select("*")
    .eq("id", hangoutId)
    .eq("group_id", groupId)
    .maybeSingle();

  if (hangoutErr) throw new Error(`Error cargando juntada: ${hangoutErr.message}`);
  if (!hangoutData) return null;
  const hangout = hangoutData as HangoutRow;

  // Fetch attendance with profile display names
  const { data: attendanceData, error: attErr } = await supabase
    .from("attendance")
    .select("*, profiles:user_id(display_name)")
    .eq("hangout_id", hangoutId)
    .order("created_at", { ascending: true });

  if (attErr) throw new Error(`Error cargando asistencia: ${attErr.message}`);

  const attendance: AttendanceWithProfile[] = ((attendanceData ?? []) as unknown[]).map(
    (row) => {
      const r = row as AttendanceWithProfile & {
        profiles: { display_name: string } | null;
      };
      return {
        ...r,
        display_name: r.profiles?.display_name ?? "anon",
      };
    },
  );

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
