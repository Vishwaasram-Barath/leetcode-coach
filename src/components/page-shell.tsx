import Link from "next/link";
import { Suspense, type ReactNode } from "react";

// The frame every page except the home page uses. Suspense shows "Loading…"
// while the signed-in user's data is fetched.
export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-12">
      <Link href="/" className="underline">
        Back to home
      </Link>
      <h1 className="mt-4 mb-6 text-3xl font-bold tracking-tight">{title}</h1>
      <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
    </main>
  );
}
