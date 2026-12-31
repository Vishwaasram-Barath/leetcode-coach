"use server";

import { revalidatePath } from "next/cache";
import { saveTags } from "@/lib/load-mistakes";
import { tagIdsSchema } from "@/lib/mistakes";
import { getRedoStatus } from "@/lib/proven-history";
import { redoFormSchema, toRedoRow } from "@/lib/redo-form";
import { sessionProblem } from "@/lib/session-state";
import { getSession } from "@/lib/supabase/server";

export type RedoResult = { ok: boolean; message: string; attemptId?: number };

const statusMessages = {
  proven: "This problem is now Proven.",
  "one-pass": "One solo pass. Pass again on another day to make it Proven.",
  "not-yet": "That's fine. Try it again in a couple of days.",
};

export async function finishRedo(form: unknown): Promise<RedoResult> {
  const session = await getSession();
  if (session.status !== "signed-in") {
    return { ok: false, message: sessionProblem(session.status) };
  }

  const checked = redoFormSchema.safeParse(form);
  if (!checked.success) return { ok: false, message: checked.error.issues[0].message };

  const row = toRedoRow(checked.data);
  const { data, error } = await session.supabase.from("attempts").insert(row).select("id").single();
  if (error) return { ok: false, message: "Saving failed. Your timer is still running." };
  revalidatePath("/");

  const redos = await session.supabase
    .from("attempts")
    .select("attempted_on, created_at, solved")
    .eq("problem_number", row.problem_number)
    .eq("is_blind_redo", true);
  if (redos.error) return { ok: true, message: "Saved.", attemptId: data.id };

  const status = getRedoStatus(
    redos.data.map((r) => ({
      attemptedOn: r.attempted_on,
      createdAt: r.created_at,
      solved: r.solved,
    })),
  );
  return { ok: true, message: `Saved. ${statusMessages[status]}`, attemptId: data.id };
}

// Tags don't change the result of a redo, only what you can learn from it.
export async function saveMistakes(attemptId: unknown, mistakes: unknown): Promise<RedoResult> {
  const session = await getSession();
  if (session.status !== "signed-in") {
    return { ok: false, message: sessionProblem(session.status) };
  }
  const tagIds = tagIdsSchema.safeParse(mistakes);
  if (typeof attemptId !== "number" || !tagIds.success) {
    return { ok: false, message: "Unknown mistake tag." };
  }
  if (!(await saveTags(session.supabase, attemptId, tagIds.data))) {
    return { ok: false, message: "Couldn't save the mistakes." };
  }
  revalidatePath("/");
  return { ok: true, message: "Mistakes saved." };
}
