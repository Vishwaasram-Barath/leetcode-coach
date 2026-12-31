"use client";

import { useState, useTransition } from "react";
import { useNow, useTimer } from "@/components/browser-values";
import {
  buttonStyle,
  errorStyle,
  fieldStyle,
  secondaryButtonStyle,
  successStyle,
} from "@/components/styles";
import { elapsedMs, formatTime } from "@/lib/timer";
import { finishRedo, type RedoResult } from "./actions";

export function RedoPanel({ problem }: { problem: { number: number; url: string } }) {
  const { timer, start, reset } = useTimer(`redo-timer:${problem.number}`);
  const now = useNow();
  const [code, setCode] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<RedoResult | null>(null);
  const [isSaving, startSaving] = useTransition();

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
          setCode("");
          setNotes("");
        }
      } catch {
        setResult({ ok: false, message: "Couldn't reach the app. Your timer is still running." });
      }
    });
  }

  const message = result && (
    <p role={result.ok ? "status" : "alert"} className={result.ok ? successStyle : errorStyle}>
      {result.message}
    </p>
  );

  if (!timer) {
    return (
      <div className="space-y-4">
        {message}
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
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p role="timer" className="font-mono text-4xl">
        {formatTime(elapsedMs(timer, now || timer.startedAt))}
      </p>
      <a href={problem.url} target="_blank" rel="noreferrer" className="inline-block underline">
        Open on LeetCode (new tab)
      </a>
      <label className="block font-medium">
        Code (optional)
        <textarea
          rows={8}
          maxLength={20000}
          spellCheck={false}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className={`${fieldStyle} font-mono text-sm`}
        />
      </label>
      <label className="block font-medium">
        Notes (optional)
        <textarea
          rows={3}
          maxLength={2000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className={fieldStyle}
        />
      </label>
      {message}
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
