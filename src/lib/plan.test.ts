import assert from "node:assert/strict";
import { test } from "node:test";
import type { AttemptSummary } from "./independence-map.ts";
import { buildPlan, redoAfterDays } from "./plan.ts";

const attempt = (changes: Partial<AttemptSummary> = {}): AttemptSummary => ({
  problem_number: 1,
  attempted_on: "2027-01-01",
  created_at: "2027-01-01T12:00:00Z",
  solved: true,
  help_level: 0,
  is_blind_redo: false,
  source: "self-reported",
  ...changes,
});

const problems = [
  { number: 1, title: "Two Sum", topic: "Arrays & Hashing", difficulty: "Easy" },
  { number: 49, title: "Group Anagrams", topic: "Arrays & Hashing", difficulty: "Medium" },
  { number: 217, title: "Contains Duplicate", topic: "Arrays & Hashing", difficulty: "Easy" },
  { number: 20, title: "Valid Parentheses", topic: "Stack", difficulty: "Easy" },
  { number: 155, title: "Min Stack", topic: "Stack", difficulty: "Medium" },
];

// One test for each row of the table.
test("not solved, given code or copied: 2 days", () => {
  assert.equal(redoAfterDays(attempt({ solved: false }), false), 2);
  assert.equal(redoAfterDays(attempt({ help_level: 3 }), false), 2);
  assert.equal(redoAfterDays(attempt({ help_level: 4 }), false), 2);
});

test("small hint, big hint or unknown: 4 days", () => {
  assert.equal(redoAfterDays(attempt({ help_level: 1 }), false), 4);
  assert.equal(redoAfterDays(attempt({ help_level: 2 }), false), 4);
  assert.equal(redoAfterDays(attempt({ help_level: null }), false), 4);
});

test("said to be alone, or one solo pass: 7 days", () => {
  assert.equal(redoAfterDays(attempt(), false), 7);
  assert.equal(redoAfterDays(attempt({ is_blind_redo: true, source: "tracked" }), false), 7);
});

test("Proven: 30 days", () => {
  assert.equal(redoAfterDays(attempt({ is_blind_redo: true }), true), 30);
});

test("a redo appears on its due day, not before", () => {
  const attempts = [attempt({ help_level: 3 })];
  assert.equal(buildPlan(problems, attempts, "2027-01-02").redos.length, 0);
  const due = buildPlan(problems, attempts, "2027-01-03").redos;
  assert.equal(due[0].reason, "You needed the code on 1 Jan. Due today.");
});

test("a Proven problem waits 30 days from the latest pass", () => {
  const redo = { is_blind_redo: true, source: "tracked" };
  const attempts = [attempt(redo), attempt({ ...redo, attempted_on: "2027-01-02" })];
  assert.equal(buildPlan(problems, attempts, "2027-01-31").redos.length, 0);
  assert.equal(buildPlan(problems, attempts, "2027-02-01").redos.length, 1);
});

test("only the latest attempt counts", () => {
  const attempts = [attempt({ solved: false }), attempt({ attempted_on: "2027-01-05" })];
  assert.equal(buildPlan(problems, attempts, "2027-01-08").redos.length, 0);
});

test("at most three redos, most overdue first", () => {
  const attempts = [1, 49, 217, 20].map((problem_number, i) =>
    attempt({ problem_number, help_level: 3, attempted_on: `2027-01-0${4 - i}` }),
  );
  const { redos } = buildPlan(problems, attempts, "2027-01-20");
  assert.deepEqual(redos.map((r) => r.problem.number), [20, 217, 49]);
});

test("suggests the easiest untried problem of the earliest topic", () => {
  const next = (attempts: AttemptSummary[]) =>
    buildPlan(problems, attempts, "2027-01-01").newProblem?.problem.number;
  assert.equal(next([]), 1);
  assert.equal(next([attempt()]), 217);
  assert.equal(next([1, 49, 217].map((n) => attempt({ problem_number: n }))), 20);
});

test("nothing due, and nothing left that is new", () => {
  const attempts = problems.map((p) => attempt({ problem_number: p.number }));
  assert.deepEqual(buildPlan(problems, attempts, "2027-01-02"), {
    unfinished: null,
    newProblem: null,
    redos: [],
  });
});

const next = (attempts: AttemptSummary[]) =>
  buildPlan(problems, attempts, "2027-01-10").newProblem?.problem.number;

test("a started topic comes before a new one", () => {
  // Halfway through Stack, with Arrays & Hashing not started at all.
  assert.equal(next([attempt({ problem_number: 20 })]), 155);
});

test("with several started topics, the latest attempt decides", () => {
  const arrays = attempt({ problem_number: 1, attempted_on: "2027-01-03" });
  const stack = attempt({ problem_number: 20, attempted_on: "2027-01-05" });
  assert.equal(next([arrays, stack]), 155);
  assert.equal(next([{ ...arrays, attempted_on: "2027-01-08" }, stack]), 217);
});

test("a finished topic is left behind, and nothing started means the first", () => {
  const stackDone = [20, 155].map((n) => attempt({ problem_number: n }));
  assert.equal(next(stackDone), 1);
  assert.equal(next([]), 1);
});

test("an unfinished problem comes before a new one, even before it is due", () => {
  const failed = attempt({ problem_number: 20, solved: false, attempted_on: "2027-01-09" });
  const plan = buildPlan(problems, [attempt(), failed], "2027-01-10");
  assert.equal(plan.unfinished?.problem.number, 20);
  assert.equal(plan.unfinished?.reason, "You last tried it on 9 Jan.");
  assert.equal(plan.newProblem, null);
});

test("an unfinished problem is never listed as a blind redo", () => {
  const failed = attempt({ solved: false, attempted_on: "2027-01-02" });
  assert.deepEqual(buildPlan(problems, [failed], "2027-01-20").redos, []);
});

test("with several unfinished problems, the latest one is shown", () => {
  const older = attempt({ problem_number: 20, solved: false, attempted_on: "2027-01-02" });
  const newer = attempt({ problem_number: 49, solved: false, attempted_on: "2027-01-05" });
  assert.equal(buildPlan(problems, [older, newer], "2027-01-10").unfinished?.problem.number, 49);
});

test("solving it brings back the new problem", () => {
  const failed = attempt({ problem_number: 20, solved: false });
  const solved = attempt({ problem_number: 20, attempted_on: "2027-01-02" });
  const plan = buildPlan(problems, [failed, solved], "2027-01-03");
  assert.equal(plan.unfinished, null);
  assert.equal(plan.newProblem?.problem.number, 155);
});

test("failing a problem you once solved makes it a redo, not unfinished", () => {
  const failed = attempt({ solved: false, attempted_on: "2027-01-02" });
  const plan = buildPlan(problems, [attempt(), failed], "2027-01-10");
  assert.equal(plan.unfinished, null);
  assert.equal(plan.redos[0].reason, "Not solved on 2 Jan. 6 days overdue.");
});
