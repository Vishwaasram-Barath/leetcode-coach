import type { AttemptSummary } from "./independence-map";
import type { getSignedIn } from "./supabase/server";

type Supabase = NonNullable<Awaited<ReturnType<typeof getSignedIn>>>["supabase"];

const pageSize = 1000; // the most rows Supabase returns at once

// Loads all of the signed-in user's attempts, a page at a time, so that old
// ones are never silently left out. Returns null if loading fails.
export async function loadAttempts(supabase: Supabase) {
  const all: (AttemptSummary & { help_level: number | null })[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("attempts")
      .select("problem_number, attempted_on, created_at, solved, help_level, is_blind_redo, source")
      .order("id")
      .range(from, from + pageSize - 1);
    if (error) return null;
    all.push(...data);
    if (data.length < pageSize) return all;
  }
}
