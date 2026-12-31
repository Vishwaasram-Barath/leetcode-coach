"use client";

import { useCallback, useState, useTransition } from "react";
import { useDraft, useNow, useTimer } from "@/components/browser-values";
import { FormMessage } from "@/components/form-message";
import {
  buttonStyle,
  fieldStyle,
  linkStyle,
  secondaryButtonStyle,
} from "@/components/styles";
import { elapsedMs, formatTime } from "@/lib/timer";
import type { LoadedTags } from "@/lib/load-mistakes";
import { finishRedo, type RedoResult } from "./actions";
import { MistakePrompt } from "./mistake-prompt";

export function RedoPanel({
  problem,
  mistakes,
}: {
  problem: { number: number; url: string };
  mistakes: LoadedTags;
}) {
  const { timer, start, reset } = useTimer(`redo-timer:${problem.number}`);
  const now = useNow();
  const draft = useDraft(`redo:${problem.number}`);
  const code = draft.values.code ?? "";
  const notes = draft.values.notes ?? "";
  const [result, setResult] = useState<RedoResult | null>(null);
  const [isSaving, startSaving] = useTransition();
  // Runs once, when the link first appears. React's autoFocus skips links.
  const focusOnAppear = useCallback((link: HTMLAnchorElement | null) => link?.focus(), []);

  function finish(outcome: "accepted" | "needed-help") {
    if (!timer) return;
    setResult(null);
    startSaving(async () => {
      try {
        const saved = await finishRedo({
          problem: String(problem.number),
          outcome,
          startedAt: timer.startedAt,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          code,
          notes,
        });
        setResult(saved);
        if (saved.ok) {
          reset();
          draft.clear();
        }
      } catch {
        setResult({ ok: false, message: "Couldn't reach the app. Your timer is still running." });
      }
    });
  }

  if (!timer) {
    return (
      <div className="space-y-4">
        <FormMessage result={result} />
        <p>Your old notes, code and pattern stay hidden. The timer starts now and can&apos;t be paused.</p>
        <button
          type="button"
          onClick={() => {
            setResult(null);
            start();
          }}
          className={buttonStyle}
        >
          Start blind redo
        </button>
        {result?.attemptId && (
          <MistakePrompt key={result.attemptId} attemptId={result.attemptId} loaded={mistakes} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p role="timer" className="font-mono text-5xl font-medium">
        {formatTime(elapsedMs(timer, now || timer.startedAt))}
      </p>
      {/* Focus moves here, so keyboard users don't lose their place. */}
      <a ref={focusOnAppear} href={problem.url} target="_blank" rel="noreferrer" className={`inline-block ${linkStyle}`}>
        Open on LeetCode (new tab)
      </a>
      <label className="block font-medium">
        Code (optional)
        <textarea
          rows={8}
          maxLength={20000}
          spellCheck={false}
          value={code}
          onChange={(event) => draft.set("code", event.target.value)}
          className={`${fieldStyle} font-mono text-sm`}
        />
      </label>
      <label className="block font-medium">
        Notes (optional)
        <textarea
          rows={3}
          maxLength={2000}
          value={notes}
          onChange={(event) => draft.set("notes", event.target.value)}
          className={fieldStyle}
        />
      </label>
      <FormMessage result={result} />
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={isSaving} onClick={() => finish("accepted")} className={buttonStyle}>
          LeetCode accepted it
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => finish("needed-help")}
          className={secondaryButtonStyle}
        >
          I needed help
        </button>
      </div>
    </div>
  );
}
