"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { attemptFormSchema } from "@/lib/attempt-form";
import { saveTags } from "@/lib/load-mistakes";
import { tagIdsSchema } from "@/lib/mistakes";
import { sessionProblem } from "@/lib/session-state";
import { getSession } from "@/lib/supabase/server";

export type ChangeResult = { ok: boolean; message: string };

const idSchema = z.number().int().positive();
const fail = (message: string): ChangeResult => ({ ok: false, message });

export async function updateAttempt(
  id: unknown,
  form: unknown,
  mistakes: unknown, // null when there are no tags to choose from
): Promise<ChangeResult> {
  const session = await getSession();
  if (session.status !== "signed-in") return fail(sessionProblem(session.status));
  const attemptId = idSchema.safeParse(id);
  if (!attemptId.success) return fail("Unknown attempt.");
  const checked = attemptFormSchema.safeParse(form);
  if (!checked.success) return fail(checked.error.issues[0].message);
  const tagIds = tagIdsSchema.nullable().safeParse(mistakes);
  if (!tagIds.success) return fail("Unknown mistake tag.");

  // An attempt never moves to another problem.
  const { problem_number, ...changes } = checked.data;

  // These filters are the rule: a tracked attempt or blind redo matches
  // nothing. Row Level Security keeps it to your own rows.
  const { data, error } = await session.supabase
    .from("attempts")
    .update(changes)
    .eq("id", attemptId.data)
    .eq("problem_number", problem_number)
    .eq("source", "self-reported")
    .eq("is_blind_redo", false)
    .select("id");
  if (error) return fail("Saving failed. Nothing was changed.");
  if (data.length === 0) return fail("This attempt can't be edited.");

  revalidatePath("/attempts");
  revalidatePath("/");
  if (tagIds.data && !(await saveTags(session.supabase, attemptId.data, tagIds.data))) {
    return fail("Saved, but the mistake tags weren't changed.");
  }
  return { ok: true, message: "Changes saved." };
}

export async function deleteAttempt(id: unknown): Promise<ChangeResult> {
  const session = await getSession();
  if (session.status !== "signed-in") return fail(sessionProblem(session.status));
  const attemptId = idSchema.safeParse(id);
  if (!attemptId.success) return fail("Unknown attempt.");

  const { data, error } = await session.supabase
    .from("attempts")
    .delete()
    .eq("id", attemptId.data)
    .select("id");
  if (error) return fail("Deleting failed. Please try again.");
  if (data.length === 0) return fail("That attempt is already gone.");

  revalidatePath("/attempts");
  revalidatePath("/");
  return { ok: true, message: "Deleted." };
}
