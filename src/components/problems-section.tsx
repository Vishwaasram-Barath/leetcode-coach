import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { errorStyle, mutedStyle } from "@/components/styles";
import type { Evidence } from "@/lib/evidence";
import {
  buildMap,
  describeHistory,
  type AttemptSummary,
  type MapEntry,
} from "@/lib/independence-map";
import { loadAttempts } from "@/lib/load-attempts";
import { loadLinks, loadTags, type LoadedTags } from "@/lib/load-mistakes";
import { repeatedMistakes, type Link as MistakeLink } from "@/lib/mistakes";
import { patternNote, problemsToRevisit } from "@/lib/pattern-check";
import { redoStatusLabels } from "@/lib/proven-history";
import { sampleProblems } from "@/lib/sample-problems";
import { getSession } from "@/lib/supabase/server";

// Signed in: your own independence map. Signed out: made-up samples.
export async function ProblemsSection() {
  const session = await getSession();
  if (session.status === "signed-out") return <SampleProblems />;
  // The box above already says it can't connect.
  if (session.status === "unreachable") return <p>Your map can&apos;t be loaded right now.</p>;

  const [problems, patterns, attempts, mistakes, links] = await Promise.all([
    session.supabase.from("problems").select("number, title, topic, expected_pattern_id").order("number"),
    session.supabase.from("patterns").select("id, name"),
    loadAttempts(session.supabase),
    loadTags(session.supabase),
    loadLinks(session.supabase),
  ]);

  const heading = <h2 className="text-xl font-semibold">Your independence map</h2>;
  if (problems.error || patterns.error || !attempts) {
    return (
      <>
        {heading}
        <p role="alert" className={`mt-2 ${errorStyle}`}>Couldn&apos;t load your map. Please refresh.</p>
      </>
    );
  }
  if (problems.data.length === 0) {
    return (
      <>
        {heading}
        <p className="mt-2">There are no problems in the database yet.</p>
      </>
    );
  }

  const thisYear = new Date().getFullYear();
  const patternNames = new Map(patterns.data.map((p) => [p.id, p.name]));
  const revisit = problemsToRevisit(problems.data, attempts);
  return (
    <>
      {revisit.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold">Try the intended pattern</h2>
          <ul className="mt-2 space-y-3">
            {revisit.map(({ problem, used }) => (
              <li key={problem.number}>
                <Link href={`/attempts?problem=${problem.number}`} className="underline">
                  {problem.number}. {problem.title}
                </Link>
                <p className={`text-sm ${mutedStyle}`}>
                  {patternNote(patternNames.get(used)!, patternNames.get(problem.expected_pattern_id)!)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <RepeatedMistakes mistakes={mistakes} links={links} attempts={attempts} />
      {heading}
      {attempts.length === 0 && (
        <p className={`mt-1 ${mutedStyle}`}>
          No attempts yet. <Link href="/log" className="underline">Log your first one</Link>.
        </p>
      )}
      {buildMap(problems.data, attempts).map(({ topic, entries }) => (
        <details
          key={topic}
          open={entries.some((e) => e.attemptCount > 0)}
          className="mt-4 rounded-xl border border-zinc-200 px-4 py-3 dark:border-zinc-800"
        >
          <summary className="cursor-pointer font-medium">
            {topic} · {entries.filter((e) => e.status === "proven").length} of {entries.length} Proven
          </summary>
          <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
            {entries.map((entry) => (
              <ProblemRow key={entry.problem.number} entry={entry} thisYear={thisYear} />
            ))}
          </ul>
        </details>
      ))}
    </>
  );
}

function RepeatedMistakes({
  mistakes,
  links,
  attempts,
}: {
  mistakes: LoadedTags;
  links: MistakeLink[] | null;
  attempts: AttemptSummary[];
}) {
  const repeated = mistakes.tags && links ? repeatedMistakes(mistakes.tags, links, attempts) : [];
  const problem = !mistakes.tags
    ? mistakes.message
    : !links && "Couldn't load your mistakes.";
  if (!problem && repeated.length === 0) return null;
  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold">Repeated mistakes</h2>
      {problem && <p className={`mt-2 ${mutedStyle}`}>{problem}</p>}
      <ul className="mt-2 space-y-3">
        {repeated.map(({ tag, count, problems }) => (
          <li key={tag.id}>
            <p className="font-medium">
              {tag.name} · {count} times
            </p>
            <p className={`text-sm ${mutedStyle}`}>
              In{" "}
              {problems.map((number, i) => (
                <span key={number}>
                  {i > 0 && ", "}
                  <Link href={`/attempts?problem=${number}`} className="underline">
                    problem {number}
                  </Link>
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Where the result came from: Proven, or else the latest attempt's source.
function evidenceOf({ status, latest }: MapEntry): Evidence | null {
  if (status === "proven") return "proven";
  if (!latest) return null;
  return latest.source === "tracked" ? "tracked" : "self-reported";
}

function ProblemRow({ entry, thisYear }: { entry: MapEntry; thisYear: number }) {
  const { problem, status, history } = entry;
  const evidence = evidenceOf(entry);
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={`/attempts?problem=${problem.number}`} className="underline">
          {problem.number}. {problem.title}
        </Link>
        <span className="flex items-center gap-2">
          {status !== "proven" && <span className="text-sm font-medium">{redoStatusLabels[status]}</span>}
          {evidence && <EvidenceBadge evidence={evidence} />}
        </span>
      </div>
      {history.length > 0 && (
        <p className={`text-sm ${mutedStyle}`}>{describeHistory(history, thisYear)}</p>
      )}
    </li>
  );
}

function SampleProblems() {
  return (
    <>
      <h2 className="text-xl font-semibold">Sample problems</h2>
      <p className={`mt-1 ${mutedStyle}`}>Made-up results, just to show the idea.</p>
      <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
        {sampleProblems.map((problem) => (
          <li key={problem.number} className="flex items-center justify-between gap-4 py-4">
            <span>
              {problem.number}. {problem.title}
            </span>
            <EvidenceBadge evidence={problem.evidence} />
          </li>
        ))}
      </ul>
    </>
  );
}
