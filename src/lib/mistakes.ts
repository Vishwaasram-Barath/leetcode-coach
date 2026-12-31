import { z } from "zod";

export type Tag = { id: number; name: string };
export type Link = { attempt_id: number; tag_id: number };

// The ticked tags, as sent to a server action.
export const tagIdsSchema = z.array(z.number().int().positive()).max(20);

// True when 0005_mistakes.sql hasn't been run. Supabase and plain Postgres use
// different codes for "no such table".
export function isMissingTable(error: { code?: string } | null) {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

// Mistakes made on two or more attempts, most frequent first, with the numbers
// of the problems they happened in.
export function repeatedMistakes(
  tags: Tag[],
  links: Link[],
  attempts: { id?: number; problem_number: number }[],
) {
  const problemOf = new Map(attempts.map((a) => [a.id, a.problem_number]));
  return tags
    .map((tag) => {
      const own = links.filter((l) => l.tag_id === tag.id && problemOf.has(l.attempt_id));
      const problems = [...new Set(own.map((l) => problemOf.get(l.attempt_id)!))];
      return { tag, count: own.length, problems: problems.sort((a, b) => a - b) };
    })
    .filter((m) => m.count >= 2)
    .sort((a, b) => b.count - a.count || a.tag.id - b.tag.id);
}
