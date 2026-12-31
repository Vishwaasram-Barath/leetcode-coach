import { z } from "zod";

export const importColumns = [
  "number",
  "date",
  "solved",
  "minutes",
  "help_level",
  "pattern_used",
  "notes",
] as const;

// One row as it appears in the file: every value is still text.
export type ImportRow = Record<(typeof importColumns)[number], string>;

const blankToNull = (text: string) => (text === "" ? null : text);

// Checks one row and turns its text into proper values. The page and the
// server both use this, so they can never disagree about what is allowed.
export const importRowSchema = z.object({
  number: z
    .string()
    .regex(/^[1-9]\d{0,5}$/, "Problem number must be a whole number")
    .transform(Number),
  date: z.iso.date("Date must look like 2026-12-31"),
  solved: z
    .enum(["yes", "no"], "Solved must be yes or no")
    .transform((answer) => answer === "yes"),
  minutes: z
    .string()
    .regex(/^([1-9]\d{0,3})?$/, "Minutes must be a whole number or blank")
    .transform((text) => (text === "" ? null : Number(text))),
  help_level: z
    .string()
    .regex(/^[0-4]?$/, "Help level must be 0 to 4 or blank")
    .transform((text) => (text === "" ? null : Number(text))),
  pattern_used: z.string().max(100, "Pattern name is too long").transform(blankToNull),
  notes: z
    .string()
    .max(2000, "Notes must be under 2,000 characters")
    .transform(blankToNull),
});

export const importSchema = z
  .array(importRowSchema)
  .min(1, "The file has no rows")
  .max(500, "Import up to 500 rows at a time");
