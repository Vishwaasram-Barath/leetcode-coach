import type { Metadata } from "next";
import Link from "next/link";
import { NotSignedIn } from "@/components/not-signed-in";
import { PageShell } from "@/components/page-shell";
import { errorStyle } from "@/components/styles";
import { canEdit } from "@/lib/attempt-rules";
import { getSession } from "@/lib/supabase/server";
import { EditForm } from "./edit-form";

export const metadata: Metadata = { title: "Edit attempt | LeetCode Coach" };

export default function EditAttemptPage({ searchParams }: PageProps<"/attempts/edit">) {
  return (
    <PageShell title="Edit attempt">
      <EditSection searchParams={searchParams} />
    </PageShell>
  );
}

async function EditSection({ searchParams }: Pick<PageProps<"/attempts/edit">, "searchParams">) {
  const { id } = await searchParams;
  const session = await getSession();
  if (session.status !== "signed-in") return <NotSignedIn status={session.status} />;

  const notFound = (
    <p>
      That attempt wasn&apos;t found. <Link href="/attempts" className="underline">My attempts</Link>
    </p>
  );
  if (typeof id !== "string" || !/^[1-9]\d{0,14}$/.test(id)) return notFound;

  const [attempts, patterns] = await Promise.all([
    session.supabase
      .from("attempts")
      .select("id, problem_number, attempted_on, solved, minutes, help_level, is_blind_redo, source, code, pattern_used_id, notes")
      .eq("id", Number(id)),
    session.supabase.from("patterns").select("id, name").order("name"),
  ]);
  if (attempts.error || patterns.error) {
    return <p role="alert" className={errorStyle}>Couldn&apos;t load the attempt. Please refresh.</p>;
  }
  const attempt = attempts.data[0];
  if (!attempt) return notFound;

  return (
    <div className="space-y-5">
      <Link href={`/attempts?problem=${attempt.problem_number}`} className="underline">
        Back to this problem&apos;s attempts
      </Link>
      {canEdit(attempt) ? (
        <EditForm key={attempt.id} attempt={attempt} patterns={patterns.data} />
      ) : (
        <p>This attempt was tracked in the app, so it can&apos;t be edited.</p>
      )}
    </div>
  );
}
