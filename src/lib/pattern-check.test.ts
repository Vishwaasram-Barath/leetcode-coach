import assert from "node:assert/strict";
import { test } from "node:test";
import type { AttemptSummary } from "./independence-map.ts";
import { patternNote, problemsToRevisit, usedOtherPattern } from "./pattern-check.ts";

const hashMap = 1;
const sorting = 3;
const problems = [{ number: 242, expected_pattern_id: hashMap }];

const solve = (pattern_used_id: number | null, attempted_on = "2027-01-01", solved = true) =>
  ({
    problem_number: 242,
    attempted_on,
    created_at: `${attempted_on}T12:00:00Z`,
    solved,
    pattern_used_id,
    help_level: 0,
    is_blind_redo: false,
    source: "self-reported",
  }) satisfies AttemptSummary;

test("a different pattern on a solved attempt is flagged", () => {
  assert.equal(usedOtherPattern(solve(sorting), hashMap), true);
  assert.equal(problemsToRevisit(problems, [solve(sorting)]).length, 1);
});

test("a blank pattern, the expected one, or no solve is never flagged", () => {
  for (const attempt of [solve(null), solve(hashMap), solve(sorting, "2027-01-01", false)]) {
    assert.equal(usedOtherPattern(attempt, hashMap), false);
    assert.equal(problemsToRevisit(problems, [attempt]).length, 0);
  }
});

test("a later solve with the expected pattern removes it", () => {
  const attempts = [solve(sorting), solve(hashMap, "2027-01-05")];
  assert.equal(problemsToRevisit(problems, attempts).length, 0);
  // A later solve with no pattern written down changes nothing.
  assert.equal(problemsToRevisit(problems, [solve(sorting), solve(null, "2027-01-05")]).length, 1);
});

test("the message is kind and names both", () => {
  assert.equal(
    patternNote("Sorting", "Hash map"),
    "This works. It used Sorting; this problem is meant to teach Hash map.",
  );
  assert.match(patternNote("Other", "Hash map"), /used another method/);
});

test("untried problems are never listed", () => {
  assert.deepEqual(problemsToRevisit(problems, []), []);
});
