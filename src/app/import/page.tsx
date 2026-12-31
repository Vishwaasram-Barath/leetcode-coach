import type { Metadata } from "next";
import Link from "next/link";
import { NotSignedIn } from "@/components/not-signed-in";
import { Suspense } from "react";
import { getSession } from "@/lib/supabase/server";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "Import attempts | LeetCode Coach" };

export default function ImportPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-12">
      <Link href="/" className="underline">
        Back to home
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Import attempts</h1>
      <p className="mt-2 mb-8 text-zinc-600 dark:text-zinc-400">
        Imported attempts are labelled Self-reported.
      </p>
      <Suspense fallback={<p>Loading…</p>}>
        <ImportSection />
      </Suspense>
    </main>
  );
}

async function ImportSection() {
  const session = await getSession();
  if (session.status !== "signed-in") return <NotSignedIn status={session.status} />;
  const { supabase } = session;

  const { data, error } = await supabase.from("problems").select("number, title");
  if (error) return <p role="alert">Couldn&apos;t load the problems. Please refresh.</p>;
  if (data.length === 0) {
    return <p>There are no problems in the database yet. Run the 0002 script first.</p>;
  }

  return <ImportForm titles={Object.fromEntries(data.map((p) => [p.number, p.title]))} />;
}
