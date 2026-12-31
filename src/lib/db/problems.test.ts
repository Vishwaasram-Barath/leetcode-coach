import assert from "node:assert/strict";
import { test } from "node:test";
import { createTestDatabase } from "./test-database.ts";

test("the database holds the NeetCode 150, each with a link and a pattern", async () => {
  const db = await createTestDatabase();
  const { rows } = await db.query<{ problems: number; links: number; patterns: number }>(
    `select count(*)::int as problems,
            count(distinct url)::int as links,
            count(pattern.id)::int as patterns
     from problems
     left join patterns pattern on pattern.id = problems.expected_pattern_id`,
  );
  assert.deepEqual(rows[0], { problems: 150, links: 150, patterns: 150 });
});

test("every topic has the number of problems the public list gives it", async () => {
  const db = await createTestDatabase();
  const { rows } = await db.query<{ topic: string; count: number }>(
    "select topic, count(*)::int as count from problems group by topic",
  );
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.topic, r.count])), {
    "Arrays & Hashing": 9,
    "Two Pointers": 5,
    "Sliding Window": 6,
    Stack: 7,
    "Binary Search": 7,
    "Linked List": 11,
    Trees: 15,
    Tries: 3,
    "Heap / Priority Queue": 7,
    Backtracking: 9,
    Graphs: 13,
    "Advanced Graphs": 6,
    "1-D Dynamic Programming": 12,
    "2-D Dynamic Programming": 11,
    Greedy: 8,
    Intervals: 6,
    "Math & Geometry": 8,
    "Bit Manipulation": 7,
  });
});
