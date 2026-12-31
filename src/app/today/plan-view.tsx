"use client";

import Link from "next/link";
import { useToday } from "@/components/browser-values";
import { mutedStyle } from "@/components/styles";
import type { AttemptSummary, Problem } from "@/lib/independence-map";
import { buildPlan } from "@/lib/plan";

// Built in the browser, because "today" depends on where you are.
export function PlanView({
  problems,
  attempts,
}: {
  problems: Problem[];
  attempts: AttemptSummary[];
}) {
  const today = useToday();
  if (!today) return <p role="status">Loading…</p>;
  const { newProblem, redos } = buildPlan(problems, attempts, today);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-xl font-semibold">Go back to</h2>
        {redos.length === 0 ? (
          <p className="mt-2">Nothing is due today.</p>
        ) : (
          <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
            {redos.map(({ problem, reason, finish }) => (
              <li key={problem.number} className="py-3">
                <Link
                  href={`/${finish ? "log" : "redo"}?problem=${problem.number}`}
                  className="font-medium underline"
                >
                  {problem.number}. {problem.title}
                </Link>
                <p className={`text-sm ${mutedStyle}`}>
                  {finish && <strong className="font-medium text-foreground">Finish this one. </strong>}
                  {reason}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">New problem</h2>
        {newProblem ? (
          <div className="mt-2 py-1">
            <Link href={`/log?problem=${newProblem.problem.number}`} className="font-medium underline">
              {newProblem.problem.number}. {newProblem.problem.title}
            </Link>
            <p className={`text-sm ${mutedStyle}`}>{newProblem.reason}</p>
          </div>
        ) : (
          <p className="mt-2">You have tried every problem.</p>
        )}
      </section>
    </div>
  );
}
