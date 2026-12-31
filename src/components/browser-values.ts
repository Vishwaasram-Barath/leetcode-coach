"use client";

import { useSyncExternalStore } from "react";
import { draftKey, parseDraft, savedPrefix, setInDraft } from "@/lib/drafts";
import { parseTimer, type TimerState } from "@/lib/timer";

// Values only the browser knows: the clock, today's date and saved timers.
// useSyncExternalStore gives the server a placeholder, then the real value.

function everySecond(update: () => void) {
  const id = setInterval(update, 1000);
  return () => clearInterval(id);
}

// The current time, updated every second. 0 on the server.
export function useNow() {
  return useSyncExternalStore(
    everySecond,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => 0,
  );
}

// Today on the user's own calendar, such as "2027-01-05". "" on the server.
export function useToday() {
  return useSyncExternalStore(
    everySecond,
    () => new Date().toLocaleDateString("en-CA"),
    () => "",
  );
}

const listeners = new Set<() => void>();

function subscribe(update: () => void) {
  listeners.add(update);
  window.addEventListener("storage", update); // changes made in another tab
  return () => {
    listeners.delete(update);
    window.removeEventListener("storage", update);
  };
}

const changed = () => listeners.forEach((update) => update());

function useStored(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
}

// A timer kept in localStorage under this name, so it survives a refresh.
export function useTimer(name: string) {
  const key = `${savedPrefix}${name}`;
  const saved = useStored(key);

  function save(timer: TimerState | null) {
    if (timer) localStorage.setItem(key, JSON.stringify(timer));
    else localStorage.removeItem(key);
    changed();
  }

  const timer = parseTimer(saved);
  return {
    timer,
    start: () => save({ startedAt: Date.now(), stoppedAt: null }),
    stop: () => timer && save({ ...timer, stoppedAt: Date.now() }),
    reset: () => save(null),
  };
}

const noChanges = () => () => {};

// False until the page's JavaScript is running. Save buttons wait for this:
// pressed earlier, the browser would send the form itself and lose the text.
export function useReady() {
  return useSyncExternalStore(noChanges, () => true, () => false);
}

// Unsaved answers for one form, such as "log:1" or "redo:20".
export function useDraft(name: string) {
  const values = parseDraft(useStored(draftKey(name)));
  return {
    values,
    set(field: string, value?: string) {
      setInDraft(localStorage, name, field, value);
      changed();
    },
    clear() {
      localStorage.removeItem(draftKey(name));
      changed();
    },
  };
}
