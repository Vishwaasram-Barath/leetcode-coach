import type { Metadata } from "next";
import { NotSignedIn } from "@/components/not-signed-in";
import { PageShell } from "@/components/page-shell";
import { errorStyle } from "@/components/styles";
import { loadAttempts } from "@/lib/load-attempts";
import { getSession } from "@/lib/supabase/server";
import { PlanView } from "./plan-view";

export const metadata: Metadata = { title: "Today's plan | LeetCode Coach" };

export default function TodayPage() {
  return (
    <PageShell title="Today's plan" intro="Pick one. You don't have to finish the list.">
      <PlanSection />
    </PageShell>
  );
}

async function PlanSection() {
  const session = await getSession();
  if (session.status !== "signed-in") return <NotSignedIn status={session.status} />;

  const [problems, attempts] = await Promise.all([
    session.supabase.from("problems").select("number, title, topic, difficulty"),
    loadAttempts(session.supabase),
  ]);
  if (problems.error || !attempts) {
    return <p role="alert" className={errorStyle}>Couldn&apos;t load your plan. Please refresh.</p>;
  }
  if (problems.data.length === 0) return <p>There are no problems in the database yet.</p>;

  return <PlanView problems={problems.data} attempts={attempts} />;
}
