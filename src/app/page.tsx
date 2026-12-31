import { Suspense } from "react";
import { AccountPanel } from "@/components/account-panel";
import { ProblemsSection } from "@/components/problems-section";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Can you solve this alone yet?</h1>
        <Suspense fallback={<p>Checking sign-in…</p>}>
          <AccountPanel searchParams={searchParams} />
        </Suspense>
      </div>
      <div className="mt-8">
        <Suspense fallback={<p role="status">Loading problems…</p>}>
          <ProblemsSection />
        </Suspense>
      </div>
    </main>
  );
}
