import { buildMap, formatDay, type AttemptSummary, type MapEntry, type Problem } from "./independence-map.ts";

// Today's plan: one new problem and up to three redos.

// How many days after the latest attempt a redo is due.
export function redoAfterDays(latest: AttemptSummary, proven: boolean) {
  const { solved, help_level } = latest;
  if (!solved || help_level === 3 || help_level === 4) return 2;
  if (help_level !== 0) return 4; // a small or big hint, or unknown
  return proven ? 30 : 7; // solved alone
}

const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86_400_000;

function whatHappened({ status }: MapEntry, latest: AttemptSummary) {
  if (!latest.solved) return "Not solved";
  if (latest.help_level === 3) return "You needed the code";
  if (latest.help_level === 4) return "You copied it";
  if (latest.help_level === 1) return "You needed a small hint";
  if (latest.help_level === 2) return "You needed a big hint";
  if (latest.help_level === null) return "Help level not known";
  if (status === "proven") return "Proven";
  return latest.is_blind_redo ? "One blind redo passed" : "You said you solved it alone";
}

const difficultyOrder = ["Easy", "Medium", "Hard"];

export function buildPlan(problems: Problem[], attempts: AttemptSummary[], today: string) {
  const topics = buildMap(problems, attempts);
  const thisYear = Number(today.slice(0, 4));

  const redos = topics
    .flatMap((t) => t.entries)
    .flatMap((entry) => {
      const { latest } = entry;
      if (!latest) return [];
      const wait = redoAfterDays(latest, entry.status === "proven");
      const overdue = dayNumber(today) - dayNumber(latest.attempted_on) - wait;
      if (overdue < 0) return [];
      const when =
        overdue === 0 ? "Due today." : `${overdue} ${overdue === 1 ? "day" : "days"} overdue.`;
      const reason = `${whatHappened(entry, latest)} on ${formatDay(latest.attempted_on, thisYear)}. ${when}`;
      return [{ problem: entry.problem, overdue, reason }];
    })
    .sort((a, b) => b.overdue - a.overdue || a.problem.number - b.problem.number)
    .slice(0, 3);

  // The easiest untried problem in the earliest topic that still has one.
  const untried = topics
    .map((t) => t.entries.filter((e) => e.attemptCount === 0).map((e) => e.problem))
    .find((list) => list.length > 0);
  const rank = (p: Problem) => difficultyOrder.indexOf(p.difficulty ?? "");
  const next = untried?.sort((a, b) => rank(a) - rank(b) || a.number - b.number)[0];
  const newProblem = next
    ? { problem: next, reason: `${next.difficulty}, next in ${next.topic}. You haven't tried it.` }
    : null;

  return { newProblem, redos };
}
