import assert from "node:assert/strict";
import { test } from "node:test";
import { elapsedMs, formatTime, parseTimer, toMinutes } from "./timer.ts";

test("a saved timer keeps counting from its start time", () => {
  const saved = parseTimer(JSON.stringify({ startedAt: 1000, stoppedAt: null }));
  assert.ok(saved);
  assert.equal(elapsedMs(saved, 66000), 65000);
});

test("a stopped timer stays still", () => {
  assert.equal(elapsedMs({ startedAt: 1000, stoppedAt: 5000 }, 999999), 4000);
});

test("minutes are whole and never below 1", () => {
  assert.equal(toMinutes(2000), 1);
  assert.equal(toMinutes(25.6 * 60000), 26);
  assert.equal(formatTime(65000), "1:05");
});

test("damaged saved text means no timer", () => {
  assert.equal(parseTimer(null), null);
  assert.equal(parseTimer("oops"), null);
  assert.equal(parseTimer("{}"), null);
});
