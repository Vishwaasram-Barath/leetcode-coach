import type { MapEntry } from "./independence-map.ts";

// What one tile on the map says about a problem, from best to not started.
export const tileStates = ["proven", "one-pass", "solved", "code", "unsolved", "untried"] as const;
export type TileState = (typeof tileStates)[number];

export const tileLabels: Record<TileState, string> = {
  proven: "Proven",
  "one-pass": "One solo pass",
  solved: "Solved, not proven",
  code: "Had the code",
  unsolved: "Not solved last time",
  untried: "Not tried",
};

export function tileState({ status, latest }: Pick<MapEntry, "status" | "latest">): TileState {
  if (status !== "not-yet") return status; // "proven" or "one-pass"
  if (!latest) return "untried";
  if (!latest.solved) return "unsolved";
  // 3 is "given code" and 4 is "copied".
  return (latest.help_level ?? 0) >= 3 ? "code" : "solved";
}
