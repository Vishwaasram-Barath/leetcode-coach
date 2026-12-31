import type { Metadata } from "next";
import { NotSignedIn } from "@/components/not-signed-in";
import { PageShell } from "@/components/page-shell";
import { errorStyle } from "@/components/styles";
import { loadTags } from "@/lib/load-mistakes";
import { getSession } from "@/lib/supabase/server";
import { LogForm } from "./log-form";

export const metadata: Metadata = { title: "Log an attempt | LeetCode Coach" };

export default function LogPage({ searchParams }: PageProps<"/log">) {
  return (
    <PageShell title="Log an attempt" intro="Solve it on LeetCode, then say how it went.">
      <LogSection searchParams={searchParams} />
    </PageShell>
  );
}

async function LogSection({ searchParams }: Pick<PageProps<"/log">, "searchParams">) {
  const { problem } = await searchParams; // from links such as /log?problem=1
  const session = await getSession();
  if (session.status !== "signed-in") return <NotSignedIn status={session.status} />;

  const [problems, patterns, mistakes] = await Promise.all([
    session.supabase.from("problems").select("number, title, topic, url").order("number"),
    session.supabase.from("patterns").select("id, name").order("name"),
    loadTags(session.supabase),
  ]);
  if (problems.error || patterns.error) {
    return <p role="alert" className={errorStyle}>Couldn&apos;t load the form. Please refresh.</p>;
  }
  if (problems.data.length === 0) return <p>There are no problems in the database yet.</p>;

  const known = problems.data.some((p) => String(p.number) === problem);
  return (
    <LogForm
      problems={problems.data}
      patterns={patterns.data}
      mistakes={mistakes}
      initialProblem={known ? String(problem) : ""}
    />
  );
}
