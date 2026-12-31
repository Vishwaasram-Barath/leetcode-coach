import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, createTestDatabase, queryAs } from "./test-database.ts";

const asha = "00000000-0000-0000-0000-00000000000a";
const ben = "00000000-0000-0000-0000-00000000000b";

// A fresh database with one attempt that belongs to Asha.
async function setUp() {
  const db = await createTestDatabase();
  await addUser(db, asha);
  await addUser(db, ben);
  await queryAs(
    db,
    asha,
    `insert into attempts (problem_number, attempted_on, solved, notes)
     values (1, '2027-01-01', true, 'mine')`,
  );
  return db;
}

const allAttempts = "select user_id, notes from attempts";

test("a user can read, change and delete their own attempt", async () => {
  const db = await setUp();
  assert.equal((await queryAs(db, asha, allAttempts)).rows.length, 1);
  const changed = await queryAs(db, asha, "update attempts set notes = 'new'");
  assert.equal(changed.affectedRows, 1);
  const deleted = await queryAs(db, asha, "delete from attempts");
  assert.equal(deleted.affectedRows, 1);
});

test("another user can't read, change or delete it", async () => {
  const db = await setUp();
  assert.equal((await queryAs(db, ben, allAttempts)).rows.length, 0);
  const changed = await queryAs(db, ben, "update attempts set notes = 'hacked'");
  assert.equal(changed.affectedRows, 0);
  const deleted = await queryAs(db, ben, "delete from attempts");
  assert.equal(deleted.affectedRows, 0);

  // Look again as the database owner, who sees every row.
  const { rows } = await db.query(allAttempts);
  assert.deepEqual(rows, [{ user_id: asha, notes: "mine" }]);
});

test("a user can't create a row in someone else's name", async () => {
  const db = await setUp();
  await assert.rejects(
    queryAs(
      db,
      ben,
      `insert into attempts (user_id, problem_number, attempted_on, solved)
       values ($1, 1, '2027-01-02', true)`,
      [asha],
    ),
    /row-level security/,
  );
});

test("a user can't hand their own row to someone else", async () => {
  const db = await setUp();
  await assert.rejects(
    queryAs(db, asha, "update attempts set user_id = $1", [ben]),
    /row-level security/,
  );
});

test("a signed-out visitor can't read attempts", async () => {
  const db = await setUp();
  await assert.rejects(queryAs(db, null, allAttempts), /permission denied/);
});

test("a tracked attempt can't be edited, but can be deleted", async () => {
  const db = await setUp();
  await db.query("update attempts set source = 'tracked', is_blind_redo = true, help_level = 0");
  const changed = await queryAs(db, asha, "update attempts set notes = 'rewritten'");
  assert.equal(changed.affectedRows, 0);
  const deleted = await queryAs(db, asha, "delete from attempts");
  assert.equal(deleted.affectedRows, 1);
});

test("a self-reported attempt can't be relabelled as tracked", async () => {
  const db = await setUp();
  await assert.rejects(
    queryAs(db, asha, "update attempts set source = 'tracked'"),
    /row-level security/,
  );
});
