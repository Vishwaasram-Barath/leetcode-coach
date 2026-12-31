import assert from "node:assert/strict";
import { test } from "node:test";
import type { AttemptSummary } from "./independence-map.ts";
import { tileState } from "./map-tile.ts";

const latest = (solved: boolean, help_level: number | null): AttemptSummary => ({
  problem_number: 1,
  attempted_on: "2027-01-01",
  created_at: "2027-01-01T12:00:00Z",
  is_blind_redo: false,
  source: "self-reported",
  solved,
  help_level,
});

test("blind redo results come first", () => {
  assert.equal(tileState({ status: "proven", latest: latest(true, 3) }), "proven");
  assert.equal(tileState({ status: "one-pass", latest: latest(false, 1) }), "one-pass");
});

test("otherwise the latest attempt decides", () => {
  const state = (solved: boolean, help: number | null) =>
    tileState({ status: "not-yet", latest: latest(solved, help) });
  assert.equal(state(true, 4), "code");
  assert.equal(state(true, 3), "code");
  assert.equal(state(true, 2), "solved");
  assert.equal(state(true, null), "solved");
  assert.equal(state(false, 3), "unsolved");
  assert.equal(tileState({ status: "not-yet", latest: null }), "untried");
});
