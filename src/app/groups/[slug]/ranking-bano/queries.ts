import "server-only";

import { getServerSupabase } from "@/lib/supabase/server";
import type { PoopLogWithProfile } from "@/lib/types";

export interface RankingEntry {
  user_id: string;
  display_name: string;
  count: number;
}

export async function getPoopRanking(groupId: string): Promise<RankingEntry[]> {
  const supabase = getServerSupabase();

  const { data, error } = await supabase
    .from("poop_logs")
    .select("user_id, profiles:user_id(display_name)")
    .eq("group_id", groupId);

  if (error) throw new Error(`Error cargando ranking: ${error.message}`);

  // Aggregate counts in JS since supabase-js doesn't support group-by easily
  const counts = new Map<string, { display_name: string; count: number }>();

  for (const row of data ?? []) {
    const r = row as unknown as {
      user_id: string;
      profiles: { display_name: string } | null;
    };
    const existing = counts.get(r.user_id);
    if (existing) {
      existing.count++;
    } else {
      counts.set(r.user_id, {
        display_name: r.profiles?.display_name ?? "anon",
        count: 1,
      });
    }
  }

  return Array.from(counts.entries())
    .map(([user_id, { display_name, count }]) => ({ user_id, display_name, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getRecentLogs(
  groupId: string,
  limit = 20,
): Promise<PoopLogWithProfile[]> {
  const supabase = getServerSupabase();

  const { data, error } = await supabase
    .from("poop_logs")
    .select("*, profiles:user_id(display_name)")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Error cargando registros: ${error.message}`);

  return ((data ?? []) as unknown[]).map((row) => {
    const r = row as PoopLogWithProfile & {
      profiles: { display_name: string } | null;
    };
    return {
      ...r,
      display_name: r.profiles?.display_name ?? "anon",
    };
  });
}
