import type { Metadata } from "next";
import { NotSignedIn } from "@/components/not-signed-in";
import { PageShell } from "@/components/page-shell";
import { getSession } from "@/lib/supabase/server";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "Import attempts | LeetCode Coach" };

export default function ImportPage() {
  return (
    <PageShell title="Import attempts" intro="Imported attempts are labelled Self-reported.">
      <ImportSection />
    </PageShell>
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
