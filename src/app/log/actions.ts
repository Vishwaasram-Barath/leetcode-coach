"use server";

import { revalidatePath } from "next/cache";
import { attemptFormSchema } from "@/lib/attempt-form";
import { saveTags } from "@/lib/load-mistakes";
import { tagIdsSchema } from "@/lib/mistakes";
import { sessionProblem } from "@/lib/session-state";
import { getSession } from "@/lib/supabase/server";

export type SaveResult = { ok: boolean; message: string };

// Anyone could call this directly, so it checks every value itself.
export async function logAttempt(form: unknown, mistakes: unknown): Promise<SaveResult> {
  const session = await getSession();
  if (session.status !== "signed-in") {
    return { ok: false, message: sessionProblem(session.status) };
  }

  const checked = attemptFormSchema.safeParse(form);
  if (!checked.success) return { ok: false, message: checked.error.issues[0].message };
  const tagIds = tagIdsSchema.safeParse(mistakes);
  if (!tagIds.success) return { ok: false, message: "Unknown mistake tag." };

  // The database fills in user_id itself. An unknown problem or pattern
  // number is refused there too.
  const { data, error } = await session.supabase
    .from("attempts")
    .insert({ ...checked.data, source: "self-reported" })
    .select("id")
    .single();
  if (error) return { ok: false, message: "Saving failed. Nothing was saved." };

  revalidatePath("/");
  if (tagIds.data.length > 0 && !(await saveTags(session.supabase, data.id, tagIds.data))) {
    return { ok: true, message: "Saved as Self-reported, but the mistake tags weren't saved." };
  }
  return { ok: true, message: "Saved as Self-reported." };
}
