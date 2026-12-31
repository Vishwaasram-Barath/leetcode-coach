import assert from "node:assert/strict";
import { test } from "node:test";
import { getProvenHistory, isProvenNow, type BlindRedo } from "./proven-history.ts";

function redo(date: string, solved: boolean, time = "10:00"): BlindRedo {
  return { attemptedOn: date, createdAt: `${date}T${time}:00Z`, solved };
}

test("no redos means no history", () => {
  assert.deepEqual(getProvenHistory([]), []);
  assert.equal(isProvenNow([]), false);
});

test("two successes on the same day are not enough", () => {
  const redos = [redo("2027-01-05", true), redo("2027-01-05", true, "18:00")];
  assert.equal(isProvenNow(redos), false);
});

test("two successes on separate days gain Proven", () => {
  const redos = [redo("2027-01-02", true), redo("2027-01-05", true)];
  assert.deepEqual(getProvenHistory(redos), [{ date: "2027-01-05", change: "gained" }]);
  assert.equal(isProvenNow(redos), true);
});

test("history keeps gained, lost and gained again, whatever the input order", () => {
  const redos = [
    redo("2027-02-02", true),
    redo("2027-01-20", false),
    redo("2027-01-02", true),
    redo("2027-01-25", true),
    redo("2027-01-05", true),
  ];
  assert.deepEqual(getProvenHistory(redos), [
    { date: "2027-01-05", change: "gained" },
    { date: "2027-01-20", change: "lost" },
    { date: "2027-02-02", change: "gained" },
  ]);
});

test("one success after losing Proven is not enough", () => {
  const redos = [
    redo("2027-01-02", true),
    redo("2027-01-05", true),
    redo("2027-01-20", false),
    redo("2027-01-25", true),
  ];
  assert.equal(isProvenNow(redos), false);
});
