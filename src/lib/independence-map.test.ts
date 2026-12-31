import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildMap,
  describeHistory,
  type AttemptSummary,
  groupByTopic,
} from "./independence-map.ts";

const problems = [
  { number: 20, title: "Valid Parentheses", topic: "Stack" },
  { number: 1, title: "Two Sum", topic: "Arrays & Hashing" },
];

const redo = (attempted_on: string, solved: boolean): AttemptSummary => ({
  problem_number: 1,
  attempted_on,
  created_at: `${attempted_on}T12:00:00Z`,
  solved,
  is_blind_redo: true,
  source: "tracked",
  help_level: 0,
});

test("groups problems by topic, in teaching order", () => {
  const map = buildMap(problems, []);
  assert.deepEqual(map.map((g) => g.topic), ["Arrays & Hashing", "Stack"]);
  assert.equal(map[0].entries[0].status, "not-yet");
  assert.equal(map[0].entries[0].latest, null);
});

test("Proven then lost shows both dates", () => {
  const map = buildMap(problems, [
    redo("2027-01-20", false),
    redo("2027-01-02", true),
    redo("2027-01-05", true),
  ]);
  const entry = map[0].entries[0];
  assert.equal(entry.status, "not-yet");
  assert.equal(describeHistory(entry.history, 2027), "Proven 5 Jan, lost 20 Jan");
  assert.equal(entry.latest?.attempted_on, "2027-01-20");
});

test("dates from another year say which year", () => {
  assert.equal(
    describeHistory([{ date: "2026-12-30", change: "gained" }], 2027),
    "Proven 30 Dec 2026",
  );
});

test("self-reported successes never count towards Proven", () => {
  const own = [redo("2027-01-02", true), redo("2027-01-05", true)].map((a) => ({
    ...a,
    is_blind_redo: false,
    source: "self-reported",
  }));
  assert.equal(buildMap(problems, own)[0].entries[0].status, "not-yet");
});

test("choices are grouped in teaching order, with unknown topics last", () => {
  const choice = (number: number, topic: string) => ({ number, topic });
  const problems = [choice(9, "New topic"), choice(20, "Stack"), choice(1, "Arrays & Hashing"), choice(155, "Stack")];
  assert.deepEqual(
    groupByTopic(problems).map((t) => [t.topic, t.problems.map((p) => p.number)]),
    [["Arrays & Hashing", [1]], ["Stack", [20, 155]], ["New topic", [9]]],
  );
});
