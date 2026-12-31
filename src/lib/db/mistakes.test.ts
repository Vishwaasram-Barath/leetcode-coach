import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, createTestDatabase, queryAs } from "./test-database.ts";

const asha = "00000000-0000-0000-0000-00000000000a";
const ben = "00000000-0000-0000-0000-00000000000b";
const links = "select attempt_id, tag_id from attempt_mistakes";

// Asha has one attempt, tagged with mistake 1.
async function setUp() {
  const db = await createTestDatabase();
  await addUser(db, asha);
  await addUser(db, ben);
  await queryAs(db, asha, "insert into attempts (problem_number, attempted_on, solved) values (1, '2027-01-01', false)");
  await queryAs(db, asha, "insert into attempt_mistakes (attempt_id, tag_id) values (1, 1)");
  return db;
}

test("the owner can read and remove their tags", async () => {
  const db = await setUp();
  assert.equal((await queryAs(db, asha, links)).rows.length, 1);
  assert.equal((await queryAs(db, asha, "delete from attempt_mistakes")).affectedRows, 1);
});

test("another user can't read, add or remove them", async () => {
  const db = await setUp();
  assert.equal((await queryAs(db, ben, links)).rows.length, 0);
  await assert.rejects(
    queryAs(db, ben, "insert into attempt_mistakes (attempt_id, tag_id) values (1, 2)"),
    /row-level security/,
  );
  assert.equal((await queryAs(db, ben, "delete from attempt_mistakes")).affectedRows, 0);
  assert.equal((await db.query(links)).rows.length, 1);
});

test("deleting an attempt removes its links", async () => {
  const db = await setUp();
  await queryAs(db, asha, "delete from attempts");
  assert.equal((await db.query(links)).rows.length, 0);
});

test("the tag list can be read but not changed", async () => {
  const db = await setUp();
  assert.equal((await queryAs(db, asha, "select * from mistake_tags")).rows.length, 12);
  await assert.rejects(queryAs(db, asha, "delete from mistake_tags"), /permission denied/);
  await assert.rejects(queryAs(db, null, links), /permission denied/);
});
