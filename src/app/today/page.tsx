import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { errorStyle } from "@/components/styles";
import { loadAttempts } from "@/lib/load-attempts";
import { getSignedIn } from "@/lib/supabase/server";
import { PlanView } from "./plan-view";

export const metadata: Metadata = { title: "Today's plan | LeetCode Coach" };

export default function TodayPage() {
  return (
    <PageShell title="Today's plan">
      <PlanSection />
    </PageShell>
  );
}

async function PlanSection() {
  const session = await getSignedIn();
  if (!session) return <p>Please sign in on the home page first.</p>;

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
