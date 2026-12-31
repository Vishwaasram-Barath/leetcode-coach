import Link from "next/link";
import { EvidenceBadge } from "@/components/evidence-badge";
import { cardStyle, linkStyle, mutedStyle } from "@/components/styles";
import { Swatch, Tile, tileColours, tileGridStyle } from "@/components/tile";
import type { Evidence } from "@/lib/evidence";
import { describeHistory, type buildMap, type MapEntry } from "@/lib/independence-map";
import { tileLabels, tileState, tileStates } from "@/lib/map-tile";
import { redoStatusLabels } from "@/lib/proven-history";

type Topic = ReturnType<typeof buildMap>[number];
const provenCount = (entries: MapEntry[]) => entries.filter((e) => e.status === "proven").length;

// Every problem as one coloured tile, grouped by topic.
export function IndependenceMap({ topics, thisYear }: { topics: Topic[]; thisYear: number }) {
  const all = topics.flatMap((t) => t.entries);
  const counts = tileStates.map((state) => ({
    state,
    count: all.filter((e) => tileState(e) === state).length,
  }));

  return (
    <section className={cardStyle}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-2xl font-bold">Your independence map</h2>
        <p className={mutedStyle}>
          {provenCount(all)} of {all.length} Proven
        </p>
      </div>
      <p className={`mt-1 ${mutedStyle}`}>
        The NeetCode 150: a well-known list of LeetCode interview problems, grouped by topic.
      </p>

      {/* The bar repeats the counts below it, so screen readers skip it. */}
      <div aria-hidden className="mt-4 flex h-4 gap-0.5 overflow-hidden rounded-md">
        {counts
          .filter(({ count }) => count > 0)
          .map(({ state, count }) => (
            <span key={state} style={{ flexGrow: count }} className={`min-w-2 basis-0 rounded-sm ${tileColours[state]}`} />
          ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {counts.map(({ state, count }) => (
          <li key={state} className="flex items-center gap-2">
            <Swatch state={state} />
            {tileLabels[state]} <span className={mutedStyle}>{count}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 space-y-5">
        {topics.map(({ topic, entries }) => (
          <div key={topic} className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[10rem_1fr]">
            <h3 className="text-sm font-semibold sm:pt-1">
              {topic}{" "}
              <span className={`font-normal sm:block ${mutedStyle}`}>
                {provenCount(entries)} of {entries.length} Proven
              </span>
            </h3>
            <div className={tileGridStyle}>
              {entries.map((entry) => (
                <Tile
                  key={entry.problem.number}
                  number={entry.problem.number}
                  title={entry.problem.title}
                  state={tileState(entry)}
                  href={`/attempts?problem=${entry.problem.number}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <details className="mt-6 border-t border-line pt-4">
        <summary className="min-h-11 cursor-pointer content-center font-medium">See the problems by name</summary>
        {topics.map(({ topic, entries }) => (
          <div key={topic} className="mt-4">
            <h3 className="font-semibold">{topic}</h3>
            <ul className="divide-y divide-line">
              {entries.map((entry) => (
                <ProblemRow key={entry.problem.number} entry={entry} thisYear={thisYear} />
              ))}
            </ul>
          </div>
        ))}
      </details>
    </section>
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
        <Link href={`/attempts?problem=${problem.number}`} className={linkStyle}>
          {problem.number}. {problem.title}
        </Link>
        <span className="flex items-center gap-2">
          {status !== "proven" && <span className="text-sm">{redoStatusLabels[status]}</span>}
          {evidence && <EvidenceBadge evidence={evidence} />}
        </span>
      </div>
      {history.length > 0 && (
        <p className={`text-sm ${mutedStyle}`}>{describeHistory(history, thisYear)}</p>
      )}
    </li>
  );
}
