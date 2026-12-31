"use server";

import { revalidatePath } from "next/cache";
import { attemptFormSchema } from "@/lib/attempt-form";
import { sessionProblem } from "@/lib/session-state";
import { getSession } from "@/lib/supabase/server";

export type SaveResult = { ok: boolean; message: string };

// Anyone could call this directly, so it checks every value itself.
export async function logAttempt(form: unknown): Promise<SaveResult> {
  const session = await getSession();
  if (session.status !== "signed-in") {
    return { ok: false, message: sessionProblem(session.status) };
  }

  const checked = attemptFormSchema.safeParse(form);
  if (!checked.success) return { ok: false, message: checked.error.issues[0].message };

  // The database fills in user_id itself. An unknown problem or pattern
  // number is refused there too.
  const { error } = await session.supabase
    .from("attempts")
    .insert({ ...checked.data, source: "self-reported" });
  if (error) return { ok: false, message: "Saving failed. Nothing was saved." };

  revalidatePath("/");
  return { ok: true, message: "Saved as Self-reported." };
}
