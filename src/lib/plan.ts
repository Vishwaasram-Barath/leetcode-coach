import {
  buildMap,
  formatDay,
  newestFirst,
  type AttemptSummary,
  type MapEntry,
  type Problem,
} from "./independence-map.ts";

// Today's plan: one problem to finish or start, and up to three redos.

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
  const solvedOnce = new Set(attempts.filter((a) => a.solved).map((a) => a.problem_number));

  const entries = topics.flatMap((t) => t.entries);

  // Started but never solved. It comes before anything new, and it isn't a
  // redo: there is nothing to redo blind before the first solve.
  const latestUnfinished = attempts
    .filter((a) => !solvedOnce.has(a.problem_number))
    .sort(newestFirst)[0];
  const unfinishedProblem = problems.find((p) => p.number === latestUnfinished?.problem_number);
  const unfinished = unfinishedProblem
    ? {
        problem: unfinishedProblem,
        reason: `You last tried it on ${formatDay(latestUnfinished.attempted_on, thisYear)}.`,
      }
    : null;

  const redos = entries
    .flatMap((entry) => {
      const { latest } = entry;
      if (!latest || !solvedOnce.has(entry.problem.number)) return [];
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

  // Stay in a topic you've started until it is finished. With several started,
  // take the one you worked on last. Otherwise open the earliest new one.
  const open = topics.filter((t) => t.entries.some((e) => e.attemptCount === 0));
  const lastAttempt = (t: (typeof open)[number]) =>
    t.entries.flatMap((e) => (e.latest ? [e.latest] : [])).sort(newestFirst)[0];
  const started = open
    .filter((t) => lastAttempt(t))
    .sort((a, b) => newestFirst(lastAttempt(a), lastAttempt(b)))[0];
  const topic = started ?? open[0];

  // Within the topic, the easiest untried problem.
  const rank = (p: Problem) => difficultyOrder.indexOf(p.difficulty ?? "");
  const next = topic?.entries
    .filter((e) => e.attemptCount === 0)
    .map((e) => e.problem)
    .sort((a, b) => rank(a) - rank(b) || a.number - b.number)[0];
  const why = started ? `you've started ${next?.topic}` : `next in ${next?.topic}`;
  const newProblem = next && !unfinished
    ? { problem: next, reason: `${next.difficulty}, ${why}. You haven't tried it.` }
    : null;

  return { unfinished, newProblem, redos };
}
