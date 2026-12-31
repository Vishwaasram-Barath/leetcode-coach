"use client";

import Papa from "papaparse";
import { useState, useTransition, type ChangeEvent } from "react";
import { helpLevels } from "@/lib/help-level";
import { importColumns, importSchema, type ImportRow } from "@/lib/import-row";
import { saveImport, type ImportResult } from "./actions";

export function ImportForm({ titles }: { titles: Record<number, string> }) {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [isSaving, startSaving] = useTransition();

  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setRows([]);
    setResult(null);

    const parsed = Papa.parse<ImportRow>(await file.text(), {
      header: true,
      skipEmptyLines: true,
      transform: (value) => value.trim(),
    });
    const missing = importColumns.filter((c) => !parsed.meta.fields?.includes(c));
    if (missing.length > 0) {
      setResult({ ok: false, message: `Missing columns: ${missing.join(", ")}` });
      return;
    }
    if (parsed.errors.length > 0) {
      setResult({ ok: false, message: `Couldn't read the file: ${parsed.errors[0].message}` });
      return;
    }
    const checked = importSchema.safeParse(parsed.data);
    if (!checked.success) {
      const issue = checked.error.issues[0];
      const row = typeof issue.path[0] === "number" ? `Row ${issue.path[0] + 1}: ` : "";
      setResult({ ok: false, message: row + issue.message });
      return;
    }
    setRows(parsed.data);
  }

  function changeHelpLevel(index: number, help_level: string) {
    setRows(rows.map((row, i) => (i === index ? { ...row, help_level } : row)));
  }

  function save() {
    startSaving(async () => {
      try {
        const saved = await saveImport(rows);
        setResult(saved);
        if (saved.ok) setRows([]);
      } catch {
        setResult({ ok: false, message: "Couldn't reach the app. Please try again." });
      }
    });
  }

  return (
    <div>
      <label className="block font-medium" htmlFor="import-file">
        Choose a CSV file
      </label>
      <input
        id="import-file"
        type="file"
        accept=".csv"
        onChange={chooseFile}
        disabled={isSaving}
        className="mt-2 block w-full rounded-lg border border-zinc-300 p-3 dark:border-zinc-700"
      />

      {result && (
        <p
          role={result.ok ? "status" : "alert"}
          className={`mt-4 font-medium ${
            result.ok
              ? "text-green-700 dark:text-green-400"
              : "text-red-700 dark:text-red-400"
          }`}
        >
          {result.message}
        </p>
      )}

      {rows.length > 0 && (
        <>
          <h2 className="mt-8 text-xl font-semibold">Check each help level</h2>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            Nothing is saved until you press the button at the bottom.
          </p>
          <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
            {rows.map((row, index) => (
              <li key={index} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {row.number}. {titles[Number(row.number)] ?? "Not in the app yet"}
                    </p>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {row.date} · {row.solved === "yes" ? "Solved" : "Not solved yet"}
                      {row.pattern_used && ` · ${row.pattern_used}`}
                    </p>
                  </div>
                  <select
                    aria-label={`Help level for problem ${row.number}`}
                    value={row.help_level}
                    onChange={(event) => changeHelpLevel(index, event.target.value)}
                    disabled={isSaving}
                    className="rounded-lg border border-zinc-300 bg-background p-2 dark:border-zinc-700"
                  >
                    <option value="">Not sure</option>
                    {helpLevels.map((label, level) => (
                      <option key={level} value={level}>
                        {level} · {label}
                      </option>
                    ))}
                  </select>
                </div>
                {row.notes && (
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{row.notes}</p>
                )}
              </li>
            ))}
          </ul>
          <button
            onClick={save}
            disabled={isSaving}
            className="mt-4 cursor-pointer rounded-lg bg-foreground px-4 py-2 font-medium text-background disabled:opacity-60"
          >
            {isSaving ? "Saving…" : `Save ${rows.length} attempts`}
          </button>
        </>
      )}
    </div>
  );
}
