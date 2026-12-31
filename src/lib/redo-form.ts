import { z } from "zod";
import { todayIn } from "./dates.ts";
import { toMinutes } from "./timer.ts";

// Checks how a blind redo ended and turns it into a database row.

export const redoFormSchema = z.object({
  problem: z.string().regex(/^[1-9]\d{0,5}$/, "Unknown problem"),
  outcome: z.enum(["accepted", "needed-help"], "Choose how it ended"),
  startedAt: z.number("Start the timer first").int().positive("Start the timer first"),
  timeZone: z.string().max(100),
  code: z.string().max(20000, "Code must be under 20,000 characters"),
  notes: z.string().max(2000, "Notes must be under 2,000 characters"),
});

// The date and minutes are worked out here, on the server. The browser can't
// pick a date, so two passes really do need two separate days.
export function toRedoRow(form: z.infer<typeof redoFormSchema>, now = new Date()) {
  return {
    problem_number: Number(form.problem),
    attempted_on: todayIn(form.timeZone, now) ?? todayIn("UTC", now)!,
    solved: form.outcome === "accepted",
    minutes: toMinutes(now.getTime() - form.startedAt),
    help_level: 0, // a blind redo has no help; needing help means not solved
    is_blind_redo: true,
    source: "tracked",
    code: form.code.trim() === "" ? null : form.code,
    notes: form.notes.trim() === "" ? null : form.notes.trim(),
  };
}
