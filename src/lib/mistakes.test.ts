import assert from "node:assert/strict";
import { test } from "node:test";
import { isMissingTable, repeatedMistakes } from "./mistakes.ts";

const tags = [
  { id: 1, name: "Off by one" },
  { id: 2, name: "Return inside the loop" },
  { id: 3, name: "Missed an edge case" },
];
const attempts = [
  { id: 10, problem_number: 20 },
  { id: 11, problem_number: 1 },
  { id: 12, problem_number: 1 },
];

test("shows mistakes made twice or more, most frequent first", () => {
  const links = [
    { attempt_id: 10, tag_id: 1 },
    { attempt_id: 11, tag_id: 1 },
    { attempt_id: 10, tag_id: 2 },
    { attempt_id: 11, tag_id: 2 },
    { attempt_id: 12, tag_id: 2 },
    { attempt_id: 12, tag_id: 3 }, // only once
  ];
  assert.deepEqual(
    repeatedMistakes(tags, links, attempts).map((m) => [m.tag.id, m.count, m.problems]),
    [[2, 3, [1, 20]], [1, 2, [1, 20]]],
  );
});

test("knows when the tables are missing", () => {
  assert.equal(isMissingTable({ code: "PGRST205" }), true);
  assert.equal(isMissingTable({ code: "42P01" }), true);
  assert.equal(isMissingTable({ code: "23505" }), false);
  assert.equal(isMissingTable(null), false);
});
