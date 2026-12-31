import { z } from "zod";
import { isFutureDate } from "./dates.ts";

// Checks the "log an attempt" form on the server. Every value arrives as text.

export const attemptFormSchema = z
  .object({
    problem: z.string("Choose a problem").regex(/^[1-9]\d{0,5}$/, "Choose a problem"),
    date: z
      .string("Choose a date")
      .pipe(z.iso.date("Choose a date"))
      .refine((date) => !isFutureDate(date), "The date can't be in the future"),
    solved: z.enum(["yes", "no"], "Choose whether you solved it"),
    minutes: z
      .string("Minutes must be a whole number or blank")
      .regex(/^([1-9]\d{0,3})?$/, "Minutes must be a whole number from 1 to 9999, or blank"),
    help_level: z.enum(["0", "1", "2", "3", "4", "unknown"], "Choose a help level"),
    pattern: z.string("Choose a pattern").regex(/^([1-9]\d{0,3})?$/, "Choose a pattern"),
    code: z.string("Code must be text").max(20000, "Code must be under 20,000 characters"),
    notes: z.string("Notes must be text").max(2000, "Notes must be under 2,000 characters"),
  })
  // Turn the text into the database's columns.
  .transform((form) => ({
    problem_number: Number(form.problem),
    attempted_on: form.date,
    solved: form.solved === "yes",
    minutes: form.minutes === "" ? null : Number(form.minutes),
    help_level: form.help_level === "unknown" ? null : Number(form.help_level),
    pattern_used_id: form.pattern === "" ? null : Number(form.pattern),
    code: form.code.trim() === "" ? null : form.code,
    notes: form.notes.trim() === "" ? null : form.notes.trim(),
  }));

// The other direction: a saved attempt, as the text the edit form shows.
export function toFormValues(attempt: {
  solved: boolean;
  help_level: number | null;
  pattern_used_id: number | null;
  code: string | null;
  notes: string | null;
}) {
  return {
    solved: attempt.solved ? "yes" : "no",
    help_level: String(attempt.help_level ?? "unknown"),
    pattern: String(attempt.pattern_used_id ?? ""),
    code: attempt.code ?? "",
    notes: attempt.notes ?? "",
  };
}
