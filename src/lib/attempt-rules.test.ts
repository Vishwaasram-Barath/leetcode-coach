import assert from "node:assert/strict";
import { test } from "node:test";
import { canEdit } from "./attempt-rules.ts";

test("only self-reported attempts can be edited", () => {
  assert.equal(canEdit({ source: "self-reported", is_blind_redo: false }), true);
  assert.equal(canEdit({ source: "tracked", is_blind_redo: true }), false);
  assert.equal(canEdit({ source: "tracked", is_blind_redo: false }), false);
});
