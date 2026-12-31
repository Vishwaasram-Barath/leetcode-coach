"use client";

import { useState, useTransition, type FormEvent } from "react";
import { FormMessage } from "@/components/form-message";
import { MistakeCheckboxes } from "@/components/mistake-checkboxes";
import { secondaryButtonStyle } from "@/components/styles";
import type { LoadedTags } from "@/lib/load-mistakes";
import { saveMistakes, type RedoResult } from "./actions";

// Offered only after a blind redo has ended, so it can't help during one.
export function MistakePrompt({ attemptId, loaded }: { attemptId: number; loaded: LoadedTags }) {
  const [result, setResult] = useState<RedoResult | null>(null);
  const [isSaving, startSaving] = useTransition();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ids = new FormData(event.currentTarget).getAll("mistake").map(Number);
    setResult(null);
    startSaving(async () => {
      try {
        setResult(await saveMistakes(attemptId, ids));
      } catch {
        setResult({ ok: false, message: "Couldn't reach the app. Please try again." });
      }
    });
  }

  if (!loaded.tags) return <MistakeCheckboxes loaded={loaded} />;
  return (
    <form onSubmit={save} className="space-y-3">
      <MistakeCheckboxes loaded={loaded} />
      <FormMessage result={result} />
      <button disabled={isSaving} className={secondaryButtonStyle}>
        {isSaving ? "Saving…" : "Save mistakes"}
      </button>
    </form>
  );
}
