import { newestFirst, type AttemptSummary } from "./independence-map.ts";

// Did a solution use the pattern the problem is meant to teach?

type Solve = { solved: boolean; pattern_used_id?: number | null };

// Only a solved attempt with a pattern filled in can be different.
export function usedOtherPattern(attempt: Solve, expected: number) {
  const used = attempt.pattern_used_id;
  return attempt.solved && used != null && used !== expected;
}

export function patternNote(used: string, expected: string) {
  const what = used === "Other" ? "another method" : used;
  return `This works. It used ${what}; this problem is meant to teach ${expected}.`;
}

// Problems whose latest solve with a known pattern used a different one. A
// later solve with the expected pattern takes the problem off the list.
export function problemsToRevisit<P extends { number: number; expected_pattern_id: number }>(
  problems: P[],
  attempts: AttemptSummary[],
) {
  return problems.flatMap((problem) => {
    const latest = attempts
      .filter((a) => a.problem_number === problem.number && a.solved && a.pattern_used_id != null)
      .sort(newestFirst)[0];
    if (!latest || !usedOtherPattern(latest, problem.expected_pattern_id)) return [];
    return [{ problem, used: latest.pattern_used_id! }];
  });
}
