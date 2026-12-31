"use client";

import { useState, useTransition, type FormEvent } from "react";
import { AttemptFields, type Pattern } from "@/components/attempt-fields";
import { useReady } from "@/components/browser-values";
import { FormMessage } from "@/components/form-message";
import { MistakeCheckboxes } from "@/components/mistake-checkboxes";
import type { LoadedTags } from "@/lib/load-mistakes";
import { buttonStyle, fieldStyle } from "@/components/styles";
import { toFormValues } from "@/lib/attempt-form";
import { updateAttempt, type ChangeResult } from "../actions";

export function EditForm({
  attempt,
  patterns,
  mistakes,
  ticked,
}: {
  attempt: Parameters<typeof toFormValues>[0] & {
    id: number;
    problem_number: number;
    attempted_on: string;
    minutes: number | null;
  };
  patterns: Pattern[];
  mistakes: LoadedTags;
  ticked: string;
}) {
  const [result, setResult] = useState<ChangeResult | null>(null);
  const [isSaving, startSaving] = useTransition();
  const ready = useReady();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(data);
    const ids = mistakes.tags ? data.getAll("mistake").map(Number) : null;
    setResult(null);
    startSaving(async () => {
      try {
        setResult(await updateAttempt(attempt.id, values, ids));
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
      <AttemptFields patterns={patterns} values={toFormValues(attempt)} />
      <MistakeCheckboxes loaded={mistakes} selected={ticked} />
      <div>
        <FormMessage result={result} />
        <button disabled={isSaving || !ready} className={buttonStyle}>
          {isSaving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
