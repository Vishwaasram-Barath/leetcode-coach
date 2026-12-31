import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { NotSignedIn } from "@/components/not-signed-in";
import { PageShell } from "@/components/page-shell";
import { ProblemPicker } from "@/components/problem-picker";
import { errorStyle, linkStyle, mutedStyle } from "@/components/styles";
import { canEdit } from "@/lib/attempt-rules";
import { helpLevels } from "@/lib/help-level";
import { patternNote, usedOtherPattern } from "@/lib/pattern-check";
import { loadLinks, loadTags } from "@/lib/load-mistakes";
import { getSession } from "@/lib/supabase/server";
import { DeleteButton } from "./delete-button";

export const metadata: Metadata = { title: "My attempts | LeetCode Coach" };

export default function AttemptsPage({ searchParams }: PageProps<"/attempts">) {
  return (
    <PageShell title="My attempts">
      <AttemptList searchParams={searchParams} />
    </PageShell>
  );
}

async function AttemptList({ searchParams }: Pick<PageProps<"/attempts">, "searchParams">) {
  const { problem } = await searchParams;
  const session = await getSession();
  if (session.status !== "signed-in") return <NotSignedIn status={session.status} />;
  const loadError = <p role="alert" className={errorStyle}>Couldn&apos;t load your attempts. Please refresh.</p>;

  const problems = await session.supabase
    .from("problems")
    .select("number, title, topic, url, expected_pattern_id")
    .order("number");
  if (problems.error) return loadError;
  const chosen = problems.data.find((p) => String(p.number) === problem);
  if (!chosen) return <ProblemPicker action="/attempts" problems={problems.data} />;

  const [attempts, patterns] = await Promise.all([
    session.supabase
      .from("attempts")
      .select("id, attempted_on, solved, minutes, help_level, is_blind_redo, source, code, pattern_used_id, notes")
      .eq("problem_number", chosen.number)
      .order("attempted_on", { ascending: false })
      .order("created_at", { ascending: false }),
    session.supabase.from("patterns").select("id, name"),
  ]);
  if (attempts.error || patterns.error) return loadError;
  const patternNames = new Map(patterns.data.map((p) => [p.id, p.name]));
  // Tags are extra: if they can't be loaded, the list still shows.
  const [mistakes, links] = await Promise.all([
    loadTags(session.supabase),
    loadLinks(session.supabase),
  ]);
  const tagNames = (attemptId: number) =>
    (links ?? [])
      .filter((l) => l.attempt_id === attemptId)
      .map((l) => mistakes.tags?.find((t) => t.id === l.tag_id)?.name)
      .join(", ");

  return (
    <div>
      <h2 className="text-xl font-semibold">
        {chosen.number}. {chosen.title}
      </h2>
      <p className="mt-2 flex flex-wrap gap-4">
        <Link href="/attempts" className={linkStyle}>
          Choose another problem
        </Link>
        <a href={chosen.url} target="_blank" rel="noreferrer" className={linkStyle}>
          Open on LeetCode (new tab)
        </a>
        <Link href={`/log?problem=${chosen.number}`} className={linkStyle}>
          Log an attempt
        </Link>
        <Link href={`/redo?problem=${chosen.number}`} className={linkStyle}>
          Blind redo
        </Link>
      </p>
      {attempts.data.length === 0 ? (
        <p className="mt-6">No attempts at this problem yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {attempts.data.map((attempt) => (
            <li key={attempt.id} className="space-y-2 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-medium">
                  {attempt.attempted_on} · {attempt.solved ? "Solved" : "Not solved"}
                  {attempt.is_blind_redo && " · Blind redo"}
                </p>
                <EvidenceBadge evidence={attempt.source === "tracked" ? "tracked" : "self-reported"} />
              </div>
              <p className={`text-sm ${mutedStyle}`}>
                Help: {attempt.help_level === null ? "Not sure" : helpLevels[attempt.help_level]}
                {attempt.minutes !== null && ` · ${attempt.minutes} min`}
                {attempt.pattern_used_id !== null && ` · ${patternNames.get(attempt.pattern_used_id)}`}
              </p>
              {usedOtherPattern(attempt, chosen.expected_pattern_id) && (
                <p className="text-sm font-medium">
                  {patternNote(
                    patternNames.get(attempt.pattern_used_id)!,
                    patternNames.get(chosen.expected_pattern_id)!,
                  )}
                </p>
              )}
              {tagNames(attempt.id) && <p className="text-sm">Mistakes: {tagNames(attempt.id)}</p>}
              {attempt.notes && <p className="text-sm break-words whitespace-pre-wrap">{attempt.notes}</p>}
              {attempt.code && (
                <details>
                  <summary className="cursor-pointer text-sm underline">Show code</summary>
                  <pre tabIndex={0} className="mt-2 overflow-x-auto rounded-lg border border-line p-3 text-sm">
                    {attempt.code}
                  </pre>
                </details>
              )}
              <div className="flex flex-wrap items-center gap-4">
                {canEdit(attempt) && (
                  <Link
                    href={`/attempts/edit?id=${attempt.id}`}
                    aria-label={`Edit attempt from ${attempt.attempted_on}`}
                    className={linkStyle}
                  >
                    Edit
                  </Link>
                )}
                <DeleteButton id={attempt.id} label={`Delete attempt from ${attempt.attempted_on}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
