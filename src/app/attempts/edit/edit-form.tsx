"use client";

import { useState, useTransition, type FormEvent } from "react";
import { AttemptFields, type AttemptDefaults, type Pattern } from "@/components/attempt-fields";
import { buttonStyle, errorStyle, fieldStyle, successStyle } from "@/components/styles";
import { updateAttempt, type ChangeResult } from "../actions";

export function EditForm({
  attempt,
  patterns,
}: {
  attempt: AttemptDefaults & {
    id: number;
    problem_number: number;
    attempted_on: string;
    minutes: number | null;
  };
  patterns: Pattern[];
}) {
  const [result, setResult] = useState<ChangeResult | null>(null);
  const [isSaving, startSaving] = useTransition();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setResult(null);
    startSaving(async () => {
      try {
        setResult(await updateAttempt(attempt.id, values));
      } catch {
        setResult({ ok: false, message: "Couldn't reach the app. Please try again." });
      }
    });
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <input type="hidden" name="problem" value={attempt.problem_number} />
      <label className="block font-medium">
        Date
        <input name="date" type="date" required defaultValue={attempt.attempted_on} className={fieldStyle} />
      </label>
      <label className="block font-medium">
        Minutes (optional)
        <input
          name="minutes"
          type="number"
          min={1}
          max={9999}
          step={1}
          defaultValue={attempt.minutes ?? ""}
          className={fieldStyle}
        />
      </label>
      <AttemptFields patterns={patterns} defaults={attempt} />
      {result && (
        <p role={result.ok ? "status" : "alert"} className={result.ok ? successStyle : errorStyle}>
          {result.message}
        </p>
      )}
      <button disabled={isSaving} className={buttonStyle}>
        {isSaving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
