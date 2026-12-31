import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, createTestDatabase, queryAs } from "./db/test-database.ts";
import { getRedoStatus } from "./proven-history.ts";
import { redoFormSchema, toRedoRow } from "./redo-form.ts";

const form = {
  problem: "1",
  outcome: "accepted" as const,
  startedAt: Date.parse("2027-01-01T11:40:00Z"),
  timeZone: "Europe/London",
  code: "",
  notes: "",
};
const user = "00000000-0000-0000-0000-00000000000a";

async function setUp() {
  const db = await createTestDatabase();
  await addUser(db, user);
  return db;
}

// Saves a redo that finished at this moment.
async function saveRedo(
  db: Awaited<ReturnType<typeof setUp>>,
  finishedAt: string,
  outcome: "accepted" | "needed-help",
) {
  const row = toRedoRow({ ...form, outcome }, new Date(finishedAt));
  const columns = Object.keys(row);
  await queryAs(
    db,
    user,
    `insert into attempts (${columns.join(", ")})
     values (${columns.map((_, i) => `$${i + 1}`).join(", ")})`,
    Object.values(row),
  );
}

async function statusNow(db: Awaited<ReturnType<typeof setUp>>) {
  const { rows } = await db.query<{ attemptedOn: string; createdAt: Date; solved: boolean }>(
    `select attempted_on::text as "attemptedOn", created_at as "createdAt", solved
     from attempts where is_blind_redo`,
  );
  return getRedoStatus(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })));
}

test("'LeetCode accepted it' saves as tracked, solved, with help level 0", () => {
  const row = toRedoRow(form, new Date("2027-01-01T12:00:00Z"));
  assert.equal(row.source, "tracked");
  assert.equal(row.is_blind_redo, true);
  assert.equal(row.solved, true);
  assert.equal(row.help_level, 0);
  assert.equal(row.minutes, 20);
});

test("'I needed help' counts as not solved", () => {
  const row = toRedoRow({ ...form, outcome: "needed-help" });
  assert.equal(row.solved, false);
  assert.equal(row.help_level, 0);
  assert.equal(row.source, "tracked");
});

test("the date is today in the user's time zone", () => {
  const lateEvening = new Date("2027-01-01T23:30:00Z");
  assert.equal(toRedoRow(form, lateEvening).attempted_on, "2027-01-01");
  const tokyo = { ...form, timeZone: "Asia/Tokyo" };
  assert.equal(toRedoRow(tokyo, lateEvening).attempted_on, "2027-01-02");
  const nonsense = { ...form, timeZone: "Mars/Base" };
  assert.equal(toRedoRow(nonsense, lateEvening).attempted_on, "2027-01-01");
});

test("two passes on separate days give Proven, and needing help loses it", async () => {
  const db = await setUp();
  await saveRedo(db, "2027-01-01T12:00:00Z", "accepted");
  await saveRedo(db, "2027-01-01T13:00:00Z", "accepted");
  assert.equal(await statusNow(db), "one-pass"); // same day counts once
  await saveRedo(db, "2027-01-03T12:00:00Z", "accepted");
  assert.equal(await statusNow(db), "proven");
  await saveRedo(db, "2027-01-20T12:00:00Z", "needed-help");
  assert.equal(await statusNow(db), "not-yet");
});

test("rejects an unknown ending or a missing start time", () => {
  assert.equal(redoFormSchema.safeParse({ ...form, outcome: "solved" }).success, false);
  assert.equal(redoFormSchema.safeParse({ ...form, startedAt: undefined }).success, false);
  assert.equal(redoFormSchema.safeParse(form).success, true);
});
