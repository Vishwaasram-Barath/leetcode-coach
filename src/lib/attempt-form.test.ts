import assert from "node:assert/strict";
import { test } from "node:test";
import { attemptFormSchema, toFormValues } from "./attempt-form.ts";
import { addUser, createTestDatabase, queryAs } from "./db/test-database.ts";

const good = {
  problem: "1",
  date: "2026-12-31",
  solved: "yes",
  minutes: "25",
  help_level: "1",
  pattern: "1",
  code: "def two_sum():\n    pass",
  notes: "  used a map  ",
};

test("turns the form into database columns", () => {
  assert.deepEqual(attemptFormSchema.parse(good), {
    problem_number: 1,
    attempted_on: "2026-12-31",
    solved: true,
    minutes: 25,
    help_level: 1,
    pattern_used_id: 1,
    code: "def two_sum():\n    pass",
    notes: "used a map",
  });
});

test("blank optional values are saved as empty, not as 0", () => {
  const row = attemptFormSchema.parse({
    ...good,
    minutes: "",
    help_level: "unknown",
    pattern: "",
    code: "  ",
    notes: "",
  });
  assert.equal(row.minutes, null);
  assert.equal(row.help_level, null);
  assert.equal(row.pattern_used_id, null);
  assert.equal(row.code, null);
  assert.equal(row.notes, null);
});

const bad = {
  problem: "abc",
  date: "2999-01-01",
  solved: "maybe",
  minutes: "-5",
  help_level: "9",
  pattern: "x",
  code: "x".repeat(20001),
  notes: "x".repeat(2001),
};

for (const [field, value] of Object.entries(bad)) {
  test(`rejects a bad ${field}`, () => {
    assert.equal(attemptFormSchema.safeParse({ ...good, [field]: value }).success, false);
  });
}

test("rejects missing fields and things that are not a form", () => {
  assert.equal(attemptFormSchema.safeParse({}).success, false);
  assert.equal(attemptFormSchema.safeParse(null).success, false);
});

test("the row saves as self-reported and reads back the same", async () => {
  const db = await createTestDatabase();
  const user = "00000000-0000-0000-0000-00000000000a";
  await addUser(db, user);
  const row = attemptFormSchema.parse(good);
  const columns = Object.keys(row);
  await queryAs(
    db,
    user,
    `insert into attempts (${columns.join(", ")})
     values (${columns.map((_, i) => `$${i + 1}`).join(", ")})`,
    Object.values(row),
  );

  const saved = await queryAs<Record<string, unknown>>(
    db,
    user,
    `select ${columns.join(", ")}, attempted_on::text, source, is_blind_redo from attempts`,
  );
  assert.deepEqual(saved.rows, [{ ...row, source: "self-reported", is_blind_redo: false }]);
});

test("a saved attempt fills the edit form and reads back unchanged", () => {
  const row = attemptFormSchema.parse({ ...good, help_level: "unknown", pattern: "" });
  const again = attemptFormSchema.parse({
    ...good,
    ...toFormValues(row),
    date: good.date,
  });
  assert.deepEqual(again, row);
});
