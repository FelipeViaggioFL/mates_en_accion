// Database row types — keep these in sync with supabase/schema.sql.
// When new modules/tables are added, add a Row interface here and annotate
// query results at the boundary in each module's queries.ts.
//
// We intentionally do NOT pass a generated `Database` generic to the Supabase
// client (see src/lib/supabase/*.ts). Generated types are great when you run
// `supabase gen types`, but hand-maintaining them to match supabase-js's
// internal shape is not worth it for a small schema. Instead, we cast results
// to the Row types below at the read boundary.

export interface HangoutRow {
  id: string;
  name: string;
  date: string; // ISO yyyy-mm-dd
  description: string | null;
  location: string | null;
  created_at: string;
}

export interface AttendanceRow {
  id: string;
  hangout_id: string;
  member_name: string;
  attended: boolean;
  excuse: string | null;
  created_at: string;
}

export interface ExcuseVoteRow {
  id: string;
  attendance_id: string;
  voter_name: string;
  is_justified: boolean;
  created_at: string;
}
