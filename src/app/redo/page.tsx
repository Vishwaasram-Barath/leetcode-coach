import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { buttonStyle, errorStyle, fieldStyle, mutedStyle } from "@/components/styles";
import { getSignedIn } from "@/lib/supabase/server";
import { RedoPanel } from "./redo-panel";

export const metadata: Metadata = { title: "Blind redo | LeetCode Coach" };

export default function RedoPage({ searchParams }: PageProps<"/redo">) {
  return (
    <PageShell title="Blind redo">
      <RedoSection searchParams={searchParams} />
    </PageShell>
  );
}

async function RedoSection({ searchParams }: Pick<PageProps<"/redo">, "searchParams">) {
  const { problem } = await searchParams;
  const session = await getSignedIn();
  if (!session) return <p>Please sign in on the home page first.</p>;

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
  if (!chosen) {
    if (data.length === 0) return <p>There are no problems in the database yet.</p>;
    return (
      <form action="/redo" className="space-y-4">
        <label className="block font-medium">
          Problem
          <select name="problem" required defaultValue="" className={fieldStyle}>
            <option value="" disabled>
              Choose a problem…
            </option>
            {data.map((p) => (
              <option key={p.number} value={p.number}>
                {p.number}. {p.title}
              </option>
            ))}
          </select>
        </label>
        <button className={buttonStyle}>Choose</button>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">
          {chosen.number}. {chosen.title}
        </h2>
        <p className={mutedStyle}>{chosen.difficulty}</p>
        <Link href="/redo" className="underline">
          Choose another problem
        </Link>
      </div>
      <RedoPanel key={chosen.number} problem={chosen} />
    </div>
  );
}
