import assert from "node:assert/strict";
import { test } from "node:test";
import { clearSaved, draftKey, moveDraft, parseDraft, setInDraft } from "./drafts.ts";

// Behaves like the browser's localStorage.
function fakeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
    clear: () => map.clear(),
  };
}

const read = (storage: Storage, name: string) => parseDraft(storage.getItem(draftKey(name)));

test("each problem has its own draft", () => {
  const storage = fakeStorage();
  setInDraft(storage, "redo:1", "code", "one");
  setInDraft(storage, "redo:20", "code", "twenty");
  setInDraft(storage, "redo:1", "notes", "a note");
  assert.deepEqual(read(storage, "redo:1"), { code: "one", notes: "a note" });
  assert.deepEqual(read(storage, "redo:20"), { code: "twenty" });
});

test("text typed before choosing a problem moves to it", () => {
  const storage = fakeStorage();
  setInDraft(storage, "log:", "code", "typed first");
  moveDraft(storage, "log:", "log:1");
  assert.equal(read(storage, "log:1").code, "typed first");
  assert.equal(read(storage, "log:").code, undefined);

  setInDraft(storage, "log:", "code", "other");
  moveDraft(storage, "log:", "log:1"); // problem 1 already has a draft
  assert.equal(read(storage, "log:1").code, "typed first");
});

test("signing out removes every draft and timer, and nothing else", () => {
  const storage = fakeStorage();
  setInDraft(storage, "log:1", "code", "x");
  storage.setItem("leetcode-coach:redo-timer:1", "{}");
  storage.setItem("leetcode-coach:log-timer", "{}");
  storage.setItem("someone-else", "keep");
  clearSaved(storage);
  assert.equal(storage.length, 1);
  assert.equal(storage.getItem("someone-else"), "keep");
});

test("damaged saved text means an empty draft", () => {
  assert.deepEqual(parseDraft("oops"), {});
  assert.deepEqual(parseDraft(null), {});
});
