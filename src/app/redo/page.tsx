import type { Metadata } from "next";
import Link from "next/link";
import { NotSignedIn } from "@/components/not-signed-in";
import { PageShell } from "@/components/page-shell";
import { ProblemPicker } from "@/components/problem-picker";
import { errorStyle, linkStyle, mutedStyle } from "@/components/styles";
import { loadTags } from "@/lib/load-mistakes";
import { getSession } from "@/lib/supabase/server";
import { RedoPanel } from "./redo-panel";

export const metadata: Metadata = { title: "Blind redo | LeetCode Coach" };

export default function RedoPage({ searchParams }: PageProps<"/redo">) {
  return (
    <PageShell title="Blind redo" intro="Solve it again with no notes and no hints.">
      <RedoSection searchParams={searchParams} />
    </PageShell>
  );
}

async function RedoSection({ searchParams }: Pick<PageProps<"/redo">, "searchParams">) {
  const { problem } = await searchParams;
  const session = await getSession();
  if (session.status !== "signed-in") return <NotSignedIn status={session.status} />;

  // Only facts about the problem are loaded. Old attempts, the topic and the
  // expected pattern never reach this page, so nothing can give the answer away.
  const { data, error } = await session.supabase
    .from("problems")
    .select("number, title, difficulty, url")
    .order("number");
  if (error) {
    return <p role="alert" className={errorStyle}>Couldn&apos;t load the problems. Please refresh.</p>;
  }

  const chosen = data.find((p) => String(p.number) === problem);
  if (!chosen) return <ProblemPicker action="/redo" problems={data} />;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">
          {chosen.number}. {chosen.title}
        </h2>
        <p className={mutedStyle}>{chosen.difficulty}</p>
        <Link href="/redo" className={linkStyle}>
          Choose another problem
        </Link>
      </div>
      <RedoPanel key={chosen.number} problem={chosen} mistakes={await loadTags(session.supabase)} />
    </div>
  );
}
