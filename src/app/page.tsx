import { Suspense } from "react";
import { AccountPanel } from "@/components/account-panel";
import { ProblemsSection } from "@/components/problems-section";
import { evidenceInfo, type Evidence } from "@/lib/evidence";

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
        <Suspense fallback={<p role="status">Loading problems…</p>}>
          <ProblemsSection />
        </Suspense>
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
