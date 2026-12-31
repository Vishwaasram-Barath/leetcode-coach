// The timer saves only when it started and stopped, so a refresh loses nothing.
export type TimerState = { startedAt: number; stoppedAt: number | null };

export function elapsedMs(timer: TimerState, now: number) {
  return Math.max(0, (timer.stoppedAt ?? now) - timer.startedAt);
}

// The database stores whole minutes, and at least 1.
export function toMinutes(ms: number) {
  return Math.min(9999, Math.max(1, Math.round(ms / 60000)));
}

// 65000 becomes "1:05".
export function formatTime(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// Reads what was saved. Anything damaged counts as "no timer".
export function parseTimer(text: string | null): TimerState | null {
  try {
    const value = JSON.parse(text ?? "null");
    return typeof value?.startedAt === "number" ? value : null;
  } catch {
    return null;
  }
}
