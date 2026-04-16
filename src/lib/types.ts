// Database row types — keep these in sync with supabase/schema.sql.

export interface HangoutRow {
  id: string;
  group_id: string;
  name: string;
  date: string; // ISO yyyy-mm-dd
  description: string | null;
  location: string | null;
  created_at: string;
}

export interface AttendanceRow {
  id: string;
  hangout_id: string;
  user_id: string;
  attended: boolean;
  excuse: string | null;
  created_at: string;
}

// Attendance enriched with profile display name (from join)
export interface AttendanceWithProfile extends AttendanceRow {
  display_name: string;
}

export interface ExcuseVoteRow {
  id: string;
  attendance_id: string;
  user_id: string;
  is_justified: boolean;
  created_at: string;
}

// Vote enriched with profile display name (from join)
export interface ExcuseVoteWithProfile extends ExcuseVoteRow {
  display_name: string;
}

export interface PoopLogRow {
  id: string;
  group_id: string;
  user_id: string;
  bathroom: string;
  custom_bathroom: string | null;
  comment: string | null;
  created_at: string;
}

export interface PoopLogWithProfile extends PoopLogRow {
  display_name: string;
}
