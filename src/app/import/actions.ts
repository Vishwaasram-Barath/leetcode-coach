"use server";

import { revalidatePath } from "next/cache";
import { isFutureDate } from "@/lib/dates";
import { importSchema, type ImportRow } from "@/lib/import-row";
import { loadAttempts } from "@/lib/load-attempts";
import { sessionProblem } from "@/lib/session-state";
import { getSession } from "@/lib/supabase/server";

export type ImportResult = { ok: boolean; message: string };

const fail = (message: string): ImportResult => ({ ok: false, message });

// Saves the reviewed rows. Anyone could call this directly, so it checks
// everything again and never trusts what the page sent.
export async function saveImport(rows: ImportRow[]): Promise<ImportResult> {
  const session = await getSession();
  if (session.status !== "signed-in") return fail(sessionProblem(session.status));
  const { supabase } = session;

  const checked = importSchema.safeParse(rows);
  if (!checked.success) return fail(checked.error.issues[0].message);

  if (checked.data.some((row) => isFutureDate(row.date))) {
    return fail("A date is in the future. Nothing was saved.");
  }

  const [patterns, problems, existing] = await Promise.all([
    supabase.from("patterns").select("id, name"),
    supabase.from("problems").select("number"),
    loadAttempts(supabase),
  ]);
  if (patterns.error || problems.error || !existing) {
    return fail("Couldn't reach the database. Nothing was saved.");
  }

  const patternIds = new Map(patterns.data.map((p) => [p.name, p.id]));
  const knownProblems = new Set(problems.data.map((p) => p.number));
  // Remember what is already saved, so importing twice doesn't add copies.
  const alreadySaved = new Set(
    existing
      .filter((a) => a.source === "self-reported")
      .map((a) => `${a.problem_number} ${a.attempted_on}`),
  );

  const newAttempts = [];
  for (const row of checked.data) {
    if (!knownProblems.has(row.number)) {
      return fail(`Problem ${row.number} isn't in the app yet. Nothing was saved.`);
    }
    if (row.pattern_used && !patternIds.has(row.pattern_used)) {
      return fail(`"${row.pattern_used}" isn't on the pattern list. Nothing was saved.`);
    }
    if (alreadySaved.has(`${row.number} ${row.date}`)) continue;

    newAttempts.push({
      problem_number: row.number,
      attempted_on: row.date,
      solved: row.solved,
      minutes: row.minutes,
      help_level: row.help_level,
      pattern_used_id: row.pattern_used ? patternIds.get(row.pattern_used) : null,
      notes: row.notes,
      source: "self-reported",
    });
  }

  if (newAttempts.length > 0) {
    // One insert for all rows: either every row is saved, or none are.
    const { error } = await supabase.from("attempts").insert(newAttempts);
    if (error) return fail("Saving failed. Nothing was saved.");
    revalidatePath("/");
  }

  const skipped = checked.data.length - newAttempts.length;
  return {
    ok: true,
    message:
      `Saved ${newAttempts.length}.` +
      (skipped > 0 ? ` Skipped ${skipped} already saved.` : ""),
  };
}
