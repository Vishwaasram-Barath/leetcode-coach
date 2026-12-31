import { Suspense, type ReactNode } from "react";
import { cardStyle } from "@/components/styles";

// The frame every page except the home page uses. Suspense shows "Loading…"
// while the signed-in user's data is fetched.
export function PageShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
      {intro && <p className="mt-2 text-lg text-muted">{intro}</p>}
      <div className={`mt-6 ${cardStyle}`}>
        <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
      </div>
    </main>
  );
}
