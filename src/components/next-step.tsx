"use client";

import Link from "next/link";
import { useToday } from "@/components/browser-values";
import type { AttemptSummary, Problem } from "@/lib/independence-map";
import { buildPlan } from "@/lib/plan";

// The one thing to do now: finish a problem, or redo one, or start a new one.
// Built in the browser, because "today" depends on where you are.
export function NextStep({
  problems,
  attempts,
}: {
  problems: Problem[];
  attempts: AttemptSummary[];
}) {
  const today = useToday();
  const plan = today ? buildPlan(problems, attempts, today) : null;
  const redo = plan?.unfinished ? undefined : plan?.redos[0];
  const step = plan && (plan.unfinished ?? redo ?? plan.newProblem);

  return (
    <section className="flex min-h-52 flex-col justify-between gap-6 rounded-2xl bg-action p-6 text-on-action sm:p-8">
      {!plan && <p role="status">Working out your next step…</p>}
      {plan && !step && <p className="text-2xl font-bold">Nothing is due today.</p>}
      {step && (
        <>
          <div>
            <p className="font-medium">
              {plan.unfinished ? "Finish this one" : redo ? "Try this again, alone" : "Start something new"}
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              {step.problem.number}. {step.problem.title}
            </h2>
            <p className="mt-2">{step.reason}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href={`/${redo ? "redo" : "log"}?problem=${step.problem.number}`}
              className="inline-flex min-h-11 items-center rounded-xl bg-on-action px-5 font-semibold text-white hover:bg-on-action/85"
            >
              {redo ? "Go to blind redo" : plan.unfinished ? "Log an attempt" : "Start this problem"}
            </Link>
            <Link href="/today" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
              See today&apos;s plan
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
