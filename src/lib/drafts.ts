// Unsaved answers and timers are kept in the browser's storage, so a refresh
// loses nothing. Every name starts the same way, so sign-out can find them all.
export const savedPrefix = "leetcode-coach:";

export type Draft = Record<string, string | undefined>;

// Reads a saved draft. Anything damaged counts as an empty one.
export function parseDraft(text: string | null): Draft {
  try {
    const value = JSON.parse(text ?? "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

// Each name has its own draft, for example "log:1" or "redo:20".
export const draftKey = (name: string) => `${savedPrefix}draft:${name}`;

// Changes one answer. `undefined` forgets it.
export function setInDraft(storage: Storage, name: string, field: string, value?: string) {
  const draft = { ...parseDraft(storage.getItem(draftKey(name))), [field]: value };
  storage.setItem(draftKey(name), JSON.stringify(draft));
}

// Carries a draft over to another name, unless that one already has its own.
export function moveDraft(storage: Storage, from: string, to: string) {
  const text = storage.getItem(draftKey(from));
  if (text === null || storage.getItem(draftKey(to)) !== null) return;
  storage.setItem(draftKey(to), text);
  storage.removeItem(draftKey(from));
}

// Removes every draft and timer. Used when signing out.
export function clearSaved(storage: Storage) {
  const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i));
  for (const key of keys) {
    if (key?.startsWith(savedPrefix)) storage.removeItem(key);
  }
}
