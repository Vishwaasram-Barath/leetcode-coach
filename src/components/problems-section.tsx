import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { GettingStarted } from "@/components/getting-started";
import { IndependenceMap } from "@/components/independence-map";
import { NextStep } from "@/components/next-step";
import { cardStyle, errorStyle, linkStyle, mutedStyle } from "@/components/styles";
import { Swatch, Tile, tileGridStyle } from "@/components/tile";
import { evidenceInfo, type Evidence } from "@/lib/evidence";
import { buildMap, type AttemptSummary } from "@/lib/independence-map";
import { loadAttempts } from "@/lib/load-attempts";
import { loadLinks, loadTags, type LoadedTags } from "@/lib/load-mistakes";
import { tileLabels, tileStates } from "@/lib/map-tile";
import { repeatedMistakes, type Link as MistakeLink } from "@/lib/mistakes";
import { patternNote, problemsToRevisit } from "@/lib/pattern-check";
import { sampleProblems } from "@/lib/sample-problems";
import { getSession } from "@/lib/supabase/server";

// Signed in: your own independence map. Signed out: made-up samples.
export async function ProblemsSection() {
  const session = await getSession();
  if (session.status === "signed-out") {
    return (
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <SampleProblems />
        <LabelMeanings />
      </div>
    );
  }
  // The line above already says it can't connect.
  if (session.status === "unreachable") return <p>Your map can&apos;t be loaded right now.</p>;

  const [problems, patterns, attempts, mistakes, links] = await Promise.all([
    session.supabase.from("problems").select("number, title, topic, difficulty, expected_pattern_id").order("number"),
    session.supabase.from("patterns").select("id, name"),
    loadAttempts(session.supabase),
    loadTags(session.supabase),
    loadLinks(session.supabase),
  ]);

  const heading = <h2 className="text-2xl font-bold">Your independence map</h2>;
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

  const patternNames = new Map(patterns.data.map((p) => [p.id, p.name]));
  const revisit = problemsToRevisit(problems.data, attempts);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <GettingStarted attempts={attempts} />
        <NextStep problems={problems.data} attempts={attempts} />
        <IndependenceMap topics={buildMap(problems.data, attempts)} thisYear={new Date().getFullYear()} />
      </div>
      <div className="space-y-5">
        <RepeatedMistakes mistakes={mistakes} links={links} attempts={attempts} />
        {revisit.length > 0 && (
          <section className={cardStyle}>
            <h2 className="text-xl font-bold">Try the intended pattern</h2>
            <p className={`mt-1 ${mutedStyle}`}>You solved these another way.</p>
            {/* Closed at first: the pattern's name is a hint for a blind redo. */}
            <details className="mt-2">
              <summary className="min-h-11 cursor-pointer content-center font-medium">
                Show {revisit.length} {revisit.length === 1 ? "problem" : "problems"} (has hints)
              </summary>
              <ul className="mt-1 space-y-4">
                {revisit.map(({ problem, used }) => (
                  <li key={problem.number}>
                    <Link href={`/attempts?problem=${problem.number}`} className={linkStyle}>
                      {problem.number}. {problem.title}
                    </Link>
                    <p className={`mt-0.5 text-sm ${mutedStyle}`}>
                      {patternNote(patternNames.get(used)!, patternNames.get(problem.expected_pattern_id)!)}
                    </p>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        )}
        <LabelMeanings />
      </div>
    </div>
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
    <section className={cardStyle}>
      <h2 className="text-xl font-bold">Repeated mistakes</h2>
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
                  <Link href={`/attempts?problem=${number}`} className={linkStyle}>
                    problem {number}
                  </Link>
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const evidenceLevels: Evidence[] = ["self-reported", "tracked", "proven"];

function LabelMeanings() {
  return (
    <section className={cardStyle}>
      <h2 className="text-xl font-bold">What the labels mean</h2>
      <dl className="mt-3 space-y-4">
        {evidenceLevels.map((level) => (
          <div key={level}>
            <dt>
              <EvidenceBadge evidence={level} />
            </dt>
            <dd className={`mt-1.5 text-sm ${mutedStyle}`}>{evidenceInfo[level].meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SampleProblems() {
  return (
    <section className={cardStyle}>
      <h2 className="text-2xl font-bold">What your map could look like</h2>
      <p className={`mt-1 ${mutedStyle}`}>Made-up results for part of the NeetCode 150. Every problem is one tile.</p>
      <div className={`mt-5 ${tileGridStyle}`}>
        {sampleProblems.map((problem) => (
          <Tile key={problem.number} {...problem} />
        ))}
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {tileStates.map((state) => (
          <li key={state} className="flex items-center gap-2">
            <Swatch state={state} /> {tileLabels[state]}
          </li>
        ))}
      </ul>
    </section>
  );
}
