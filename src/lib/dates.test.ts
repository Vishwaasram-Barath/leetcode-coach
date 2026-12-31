import assert from "node:assert/strict";
import { test } from "node:test";
import { isFutureDate, todayIn } from "./dates.ts";

test("allows tomorrow for people ahead of the server, but no later", () => {
  const now = Date.parse("2027-01-05T12:00:00Z");
  assert.equal(isFutureDate("2027-01-05", now), false);
  assert.equal(isFutureDate("2027-01-06", now), false);
  assert.equal(isFutureDate("2027-01-07", now), true);
});

test("an unknown time zone gives null", () => {
  assert.equal(todayIn("Mars/Base"), null);
});
