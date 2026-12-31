import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { linkStyle, mutedStyle } from "@/components/styles";
import { Swatch } from "@/components/tile";
import { tileLabels, tileStates, type TileState } from "@/lib/map-tile";

export const metadata: Metadata = { title: "Guide | LeetCode Coach" };

const tileMeanings: Record<TileState, string> = {
  proven: "You passed two blind redos on separate days.",
  "one-pass": "You passed your latest blind redo. Pass again on another day.",
  solved: "You solved it, alone or with hints, but haven't proved it yet.",
  code: "You were given the code, or copied it.",
  unsolved: "Your latest attempt didn't solve it.",
  untried: "No attempts yet.",
};

export default function GuidePage() {
  return (
    <PageShell title="Guide" intro="Find out which problems you can really solve alone.">
      <div className="space-y-8">
        <Section title="What are these problems?">
          <p>
            They are the NeetCode 150: a well-known list of 150 LeetCode problems for coding
            interviews, grouped into 18 topics. The topics start with the basics, so go from top to
            bottom if you&apos;re not sure where to begin.
          </p>
          <p className={`text-sm ${mutedStyle}`}>
            This app isn&apos;t connected to NeetCode or LeetCode. You solve the problems on LeetCode.
          </p>
        </Section>

        <Section title="How to use it">
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              <strong>Pick a problem.</strong> The home page suggests one, or choose a tile on the map.
            </li>
            <li>
              <strong>Solve it on LeetCode, then <Link href="/log" className={linkStyle}>log it</Link>.</strong>{" "}
              Say how much help you had. Using hints is fine. Hiding it only fools you.
            </li>
            <li>
              <strong>Check <Link href="/today" className={linkStyle}>Today&apos;s plan</Link>.</strong> It
              tells you when to go back to a problem. More help last time means going back sooner.
            </li>
            <li>
              <strong>Do a <Link href="/redo" className={linkStyle}>blind redo</Link>.</strong> The timer
              runs and your old notes are hidden. At the end, say if LeetCode accepted it or you needed help.
            </li>
            <li>
              <strong>Pass twice, on separate days.</strong> The problem is now Proven. If you need help
              in a later blind redo, you lose it and can win it back.
            </li>
          </ol>
        </Section>

        <Section title="What the tiles mean">
          <ul className="space-y-3">
            {tileStates.map((state) => (
              <li key={state} className="flex gap-3">
                <span className="mt-1">
                  <Swatch state={state} />
                </span>
                <span>
                  <strong>{tileLabels[state]}.</strong> {tileMeanings[state]}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Good to know">
          <ul className="list-disc space-y-2 pl-5">
            <li>The app can&apos;t see your LeetCode account. It trusts what you tell it.</li>
            <li>Other users can&apos;t see your attempts. The person who runs this app can.</li>
            <li>You can delete any attempt from its problem&apos;s page.</li>
          </ul>
        </Section>
      </div>
    </PageShell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
