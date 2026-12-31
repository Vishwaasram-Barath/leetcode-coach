"use client";

import Link from "next/link";
import { buttonStyle, linkStyle } from "@/components/styles";

// Shown instead of a page when something unexpected breaks.
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-2 mb-6">Check your connection, then try again.</p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => retry()} className={buttonStyle}>
          Try again
        </button>
        <Link href="/" className={linkStyle}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
