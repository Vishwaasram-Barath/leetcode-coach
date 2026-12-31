"use client";

import { useState, useTransition, type FormEvent } from "react";
import { moveDraft } from "@/lib/drafts";
import { AttemptFields, type Pattern } from "@/components/attempt-fields";
import { useDraft, useNow, useReady, useTimer, useToday } from "@/components/browser-values";
import { FormMessage } from "@/components/form-message";
import { MistakeCheckboxes } from "@/components/mistake-checkboxes";
import { ProblemOptions, type ProblemChoice } from "@/components/problem-options";
import type { LoadedTags } from "@/lib/load-mistakes";
import {
  buttonStyle,
  fieldStyle,
  linkStyle,
  secondaryButtonStyle,
} from "@/components/styles";
import { elapsedMs, formatTime, toMinutes } from "@/lib/timer";
import { logAttempt, type SaveResult } from "./actions";

export function LogForm({
  problems,
  patterns,
  mistakes,
  initialProblem,
}: {
  problems: (ProblemChoice & { url: string })[];
  patterns: Pattern[];
  mistakes: LoadedTags;
  initialProblem: string;
}) {
  const { timer, start, stop, reset } = useTimer("log-timer");
  const now = useNow();
  const today = useToday();
  const ready = useReady();
  const [problem, setProblem] = useState(initialProblem);
  const [linked, setLinked] = useState(initialProblem);
  // Following a link to another problem changes the choice.
  if (linked !== initialProblem) {
    setLinked(initialProblem);
    setProblem(initialProblem);
  }
  const draft = useDraft(`log:${problem}`);
  const [version, setVersion] = useState(0); // a new number empties the form
  const [result, setResult] = useState<SaveResult | null>(null);
  const [isSaving, startSaving] = useTransition();

  const elapsed = timer ? elapsedMs(timer, now || timer.startedAt) : 0;
  const url = problems.find((p) => String(p.number) === problem)?.url;
  const running = timer !== null && timer.stoppedAt === null;
  // Typed minutes win. Otherwise the timer fills them in.
  const minutes = draft.values.minutes ?? (timer ? String(toMinutes(elapsed)) : "");

  function choose(next: string) {
    if (problem === "") moveDraft(localStorage, "log:", `log:${next}`);
    setProblem(next);
    // Put the problem in the address, so a refresh comes back to it.
    window.history.replaceState(null, "", `/log?problem=${next}`);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    // Sending it ourselves means a rejected form keeps what you typed.
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(data);
    const ticked = data.getAll("mistake").map(Number);
    setResult(null);
    startSaving(async () => {
      try {
        const saved = await logAttempt(values, ticked);
        setResult(saved);
        if (saved.ok) {
          draft.clear();
          reset();
          setVersion((v) => v + 1);
        }
      } catch {
        setResult({ ok: false, message: "Couldn't reach the app. Please try again." });
      }
    });
  }

  return (
    <form
      onSubmit={save}
      // Every answer is copied into the draft as it is typed.
      onChange={(event) => {
        const { name, value } = event.target as unknown as HTMLInputElement;
        if (name === "mistake") {
          const ticked = new FormData(event.currentTarget).getAll("mistake");
          draft.set("mistakes", ticked.join(","));
        } else if (name && name !== "problem") draft.set(name, value);
      }}
      className="space-y-5"
    >
      <label className="block font-medium">
        Problem
        <select
          name="problem"
          required
          value={problem}
          onChange={(event) => choose(event.target.value)}
          className={fieldStyle}
        >
          <option value="" disabled>
            Choose a problem…
          </option>
          <ProblemOptions problems={problems} />
        </select>
      </label>
      {url && (
        <a href={url} target="_blank" rel="noreferrer" className={`inline-block ${linkStyle}`}>
          Open on LeetCode (new tab)
        </a>
      )}

      <fieldset className="rounded-lg border border-line p-4">
        <legend className="px-1 font-medium">Time</legend>
        <p role="timer" className="font-mono text-3xl">
          {formatTime(elapsed)}
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          {running ? (
            <button type="button" onClick={stop} className={secondaryButtonStyle}>
              Stop timer
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                draft.set("minutes");
                start();
              }}
              className={secondaryButtonStyle}
            >
              {timer ? "Start again" : "Start timer"}
            </button>
          )}
          {timer && (
            <button type="button" onClick={reset} className={secondaryButtonStyle}>
              Clear timer
            </button>
          )}
        </div>
        <label className="mt-3 block font-medium">
          Minutes (the timer fills this in, or type them)
          <input
            name="minutes"
            type="number"
            min={1}
            max={9999}
            step={1}
            value={minutes}
            onChange={(event) => draft.set("minutes", event.target.value)}
            className={fieldStyle}
          />
        </label>
      </fieldset>

      <label className="block font-medium">
        Date
        <input
          name="date"
          type="date"
          required
          max={today}
          value={draft.values.date ?? today}
          onChange={(event) => draft.set("date", event.target.value)}
          className={fieldStyle}
        />
      </label>

      {/* A new key rebuilds these fields from the draft. */}
      <div key={`${problem}:${ready}:${version}`} className="space-y-5">
        <AttemptFields patterns={patterns} values={draft.values} />
        <MistakeCheckboxes loaded={mistakes} selected={draft.values.mistakes} />
      </div>

      <div>
        <FormMessage result={result} />
        <button disabled={isSaving || !ready} className={buttonStyle}>
          {isSaving ? "Saving…" : "Save attempt"}
        </button>
      </div>
    </form>
  );
}
