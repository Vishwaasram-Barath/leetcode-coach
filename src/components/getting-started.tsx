import Link from "next/link";
import { cardStyle, linkStyle, mutedStyle } from "@/components/styles";
import type { AttemptSummary } from "@/lib/independence-map";

// Shown on the home page until the first blind redo. The ticks come from your
// attempts, so nothing extra is saved.
export function GettingStarted({ attempts }: { attempts: AttemptSummary[] }) {
  if (attempts.some((a) => a.is_blind_redo)) return null;
  const steps = [
    {
      done: attempts.length > 0,
      title: "Solve a problem on LeetCode, then log it here",
      text: "Say honestly how much help you had. Your code still runs on LeetCode, not here.",
    },
    {
      done: false,
      title: "A few days later, do a blind redo",
      text: "Solve it again with your notes hidden. Today's plan tells you when.",
    },
    {
      done: false,
      title: "Pass again on another day",
      text: "Its tile turns yellow. That means Proven: you can solve it alone.",
    },
  ];

  return (
    <section className={cardStyle}>
      <h2 className="text-2xl font-bold">{attempts.length === 0 ? "Welcome. Here's how it works" : "Getting started"}</h2>
      <ol className="mt-4 grid gap-5 md:grid-cols-3">
        {steps.map(({ done, title, text }, i) => (
          <li key={title} className="flex gap-3">
            <span
              aria-hidden
              className={`flex size-8 shrink-0 items-center justify-center rounded-full font-semibold ${
                done ? "bg-action text-on-action" : "bg-raised text-ink"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <div>
              <p className="font-medium">
                {title}
                {done && <span className="sr-only"> (done)</span>}
              </p>
              <p className={`mt-1 text-sm ${mutedStyle}`}>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-5">
        <Link href="/guide" className={linkStyle}>
          Read the full guide
        </Link>
      </p>
    </section>
  );
}
