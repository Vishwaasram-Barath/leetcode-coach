import assert from "node:assert/strict";
import { test } from "node:test";
import { importRowSchema, importSchema, type ImportRow } from "./import-row.ts";

const goodRow: ImportRow = {
  number: "704",
  date: "2027-01-02",
  solved: "yes",
  minutes: "",
  help_level: "",
  pattern_used: "Binary search",
  notes: "",
};

test("turns text into proper values", () => {
  assert.deepEqual(importRowSchema.parse({ ...goodRow, minutes: "25", help_level: "2" }), {
    number: 704,
    date: "2027-01-02",
    solved: true,
    minutes: 25,
    help_level: 2,
    pattern_used: "Binary search",
    notes: null,
  });
});

test("a blank help level stays unknown and does not become 0 (alone)", () => {
  assert.equal(importRowSchema.parse(goodRow).help_level, null);
});

const badValues: Partial<ImportRow>[] = [
  { number: "" },
  { number: "7.5" },
  { date: "31/12/2026" },
  { date: "2027-02-30" },
  { solved: "maybe" },
  { minutes: "0" },
  { help_level: "5" },
  { notes: "x".repeat(2001) },
];
for (const bad of badValues) {
  test(`rejects ${JSON.stringify(bad).slice(0, 40)}`, () => {
    assert.equal(importRowSchema.safeParse({ ...goodRow, ...bad }).success, false);
  });
}

test("rejects an empty file", () => {
  assert.equal(importSchema.safeParse([]).success, false);
});
