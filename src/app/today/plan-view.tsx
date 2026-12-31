"use client";

import Link from "next/link";
import { useToday } from "@/components/browser-values";
import { mutedStyle, secondaryButtonStyle } from "@/components/styles";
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
  const { unfinished, newProblem, redos } = buildPlan(problems, attempts, today);

  const next = unfinished ?? newProblem;
  const nextSection = (
    <section>
      <h2 className="text-xl font-bold">{unfinished ? "Finish this one" : "New problem"}</h2>
      {next ? (
        <ul>
          <PlanRow {...next} page="log" action="Log it" />
        </ul>
      ) : (
        <p className="mt-2">You have tried every problem.</p>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      {unfinished && nextSection}
      <section>
        <h2 className="text-xl font-bold">Go back to</h2>
        {redos.length === 0 ? (
          <p className="mt-2">Nothing is due today.</p>
        ) : (
          <ul className="divide-y divide-line">
            {redos.map(({ problem, reason }) => (
              <PlanRow key={problem.number} problem={problem} reason={reason} page="redo" action="Redo" />
            ))}
          </ul>
        )}
      </section>
      {!unfinished && nextSection}
    </div>
  );
}

function PlanRow({
  problem,
  reason,
  page,
  action,
}: {
  problem: Problem;
  reason: string;
  page: "log" | "redo";
  action: string;
}) {
  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="font-medium">
          {problem.number}. {problem.title}
        </p>
        <p className={`text-sm ${mutedStyle}`}>{reason}</p>
      </div>
      <Link
        href={`/${page}?problem=${problem.number}`}
        aria-label={`${action}: ${problem.number}. ${problem.title}`}
        className={`shrink-0 ${secondaryButtonStyle}`}
      >
        {action}
      </Link>
    </li>
  );
}
