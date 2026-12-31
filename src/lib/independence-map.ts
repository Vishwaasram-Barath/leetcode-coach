import {
  getProvenHistory,
  getRedoStatus,
  type ProvenEvent,
  type RedoStatus,
} from "./proven-history.ts";

export type Problem = { number: number; title: string; topic: string; difficulty?: string };

export type AttemptSummary = {
  id?: number;
  problem_number: number;
  attempted_on: string;
  created_at: string;
  solved: boolean;
  is_blind_redo: boolean;
  source: string;
  help_level: number | null;
  pattern_used_id?: number | null;
};

export type MapEntry = {
  problem: Problem;
  status: RedoStatus;
  history: ProvenEvent[];
  attemptCount: number;
  latest: AttemptSummary | null;
};

// The order NeetCode teaches them in. A topic not listed here goes last.
const topicOrder = [
  "Arrays & Hashing", "Two Pointers", "Sliding Window", "Stack", "Binary Search",
  "Linked List", "Trees", "Tries", "Heap / Priority Queue", "Backtracking",
  "Graphs", "Advanced Graphs", "1-D Dynamic Programming",
  "2-D Dynamic Programming", "Greedy", "Intervals", "Math & Geometry",
  "Bit Manipulation",
];
const position = (topic: string) => {
  const index = topicOrder.indexOf(topic);
  return index === -1 ? topicOrder.length : index;
};

// Newest first: by the day it happened, then by when it was saved.
export function newestFirst(a: AttemptSummary, b: AttemptSummary) {
  return (
    b.attempted_on.localeCompare(a.attempted_on) ||
    Date.parse(b.created_at) - Date.parse(a.created_at)
  );
}

export function groupByProblem(attempts: AttemptSummary[]) {
  const groups = new Map<number, AttemptSummary[]>();
  for (const attempt of attempts) {
    const group = groups.get(attempt.problem_number) ?? [];
    group.push(attempt);
    groups.set(attempt.problem_number, group);
  }
  for (const group of groups.values()) group.sort(newestFirst);
  return groups;
}

// Topics in teaching order, each with its own problems.
export function groupByTopic<P extends { topic: string }>(problems: P[]) {
  const topics = new Map<string, P[]>();
  for (const problem of [...problems].sort((a, b) => position(a.topic) - position(b.topic))) {
    topics.set(problem.topic, [...(topics.get(problem.topic) ?? []), problem]);
  }
  return [...topics].map(([topic, problems]) => ({ topic, problems }));
}

export function buildMap(problems: Problem[], attempts: AttemptSummary[]) {
  const byProblem = groupByProblem(attempts);

  const toEntry = (problem: Problem): MapEntry => {
    const own = byProblem.get(problem.number) ?? [];
    const redos = own
      .filter((a) => a.is_blind_redo)
      .map((a) => ({ attemptedOn: a.attempted_on, createdAt: a.created_at, solved: a.solved }));
    return {
      problem,
      status: getRedoStatus(redos),
      history: getProvenHistory(redos),
      attemptCount: own.length,
      latest: own[0] ?? null,
    };
  };

  return groupByTopic(problems).map(({ topic, problems }) => ({
    topic,
    entries: problems.map(toEntry),
  }));
}

// "2027-01-05" becomes "5 Jan", with the year added if it isn't this year.
export function formatDay(date: string, thisYear: number) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: date.startsWith(`${thisYear}-`) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

// For example "Proven 5 Jan, lost 20 Jan". Empty if never Proven.
export function describeHistory(history: ProvenEvent[], thisYear: number) {
  return history
    .map((e) => `${e.change === "gained" ? "Proven" : "lost"} ${formatDay(e.date, thisYear)}`)
    .join(", ");
}
