export type BlindRedo = {
  attemptedOn: string; // a date such as "2027-01-05"
  createdAt: string; // a full time, used to order redos on the same day
  solved: boolean;
};

export type ProvenEvent = { date: string; change: "gained" | "lost" };

// Works out every date "Proven" was gained or lost for ONE problem.
// Pass in blind redos only. The input can be in any order.
export function getProvenHistory(redos: BlindRedo[]): ProvenEvent[] {
  const inOrder = [...redos].sort(
    (a, b) =>
      a.attemptedOn.localeCompare(b.attemptedOn) ||
      Date.parse(a.createdAt) - Date.parse(b.createdAt),
  );

  const history: ProvenEvent[] = [];
  let proven = false;
  let successDays = new Set<string>(); // a set, so one day only counts once

  for (const redo of inOrder) {
    if (redo.solved) {
      successDays.add(redo.attemptedOn);
      if (!proven && successDays.size >= 2) {
        proven = true;
        history.push({ date: redo.attemptedOn, change: "gained" });
      }
    } else {
      if (proven) history.push({ date: redo.attemptedOn, change: "lost" });
      proven = false;
      successDays = new Set(); // start again: two new successes are needed
    }
  }

  return history;
}

export function isProvenNow(redos: BlindRedo[]): boolean {
  return getProvenHistory(redos).at(-1)?.change === "gained";
}

export type RedoStatus = "not-yet" | "one-pass" | "proven";

export const redoStatusLabels: Record<RedoStatus, string> = {
  "not-yet": "Not yet",
  "one-pass": "One solo pass",
  proven: "Proven",
};

// Where ONE problem stands today. Pass in its blind redos only.
export function getRedoStatus(redos: BlindRedo[]): RedoStatus {
  if (isProvenNow(redos)) return "proven";
  const latest = [...redos].sort(
    (a, b) =>
      b.attemptedOn.localeCompare(a.attemptedOn) ||
      Date.parse(b.createdAt) - Date.parse(a.createdAt),
  )[0];
  return latest?.solved ? "one-pass" : "not-yet";
}
