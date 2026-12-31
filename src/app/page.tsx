import { Suspense } from "react";
import { AccountPanel } from "@/components/account-panel";
import { EvidenceBadge } from "@/components/evidence-badge";
import { evidenceInfo, type Evidence } from "@/lib/evidence";
import { sampleProblems } from "@/lib/sample-problems";

const evidenceLevels: Evidence[] = ["self-reported", "tracked", "proven"];

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-12">
      <p className="font-medium text-zinc-600 dark:text-zinc-400">LeetCode Coach</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">
        Can you solve this alone yet?
      </h1>

      <section className="mt-8 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
        <Suspense fallback={<p>Checking sign-in…</p>}>
          <AccountPanel searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Sample problems</h2>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Made-up results, just to show the idea.
        </p>
        <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
          {sampleProblems.map((problem) => (
            <li
              key={problem.number}
              className="flex items-center justify-between gap-4 py-4"
            >
              <span>
                {problem.number}. {problem.title}
              </span>
              <EvidenceBadge evidence={problem.evidence} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">What the labels mean</h2>
        <dl className="mt-4 space-y-4">
          {evidenceLevels.map((level) => (
            <div key={level}>
              <dt className="font-medium">{evidenceInfo[level].label}</dt>
              <dd className="text-zinc-600 dark:text-zinc-400">
                {evidenceInfo[level].meaning}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
