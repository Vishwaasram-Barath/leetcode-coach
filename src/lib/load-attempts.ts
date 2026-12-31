import type { SupabaseClient } from "@supabase/supabase-js";
import type { AttemptSummary } from "./independence-map";

const pageSize = 1000; // the most rows Supabase returns at once

// Loads all of the signed-in user's attempts, a page at a time, so that old
// ones are never silently left out. Returns null if loading fails.
export async function loadAttempts(supabase: SupabaseClient) {
  const all: AttemptSummary[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("attempts")
      .select("id, problem_number, attempted_on, created_at, solved, help_level, is_blind_redo, source, pattern_used_id")
      .order("id")
      .range(from, from + pageSize - 1);
    if (error) return null;
    all.push(...data);
    if (data.length < pageSize) return all;
  }
}
