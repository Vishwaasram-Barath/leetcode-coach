import Link from "next/link";
import { signInWithGitHub, signOut } from "@/app/auth/actions";
import { NotSignedIn } from "@/components/not-signed-in";
import { getSession } from "@/lib/supabase/server";
import { getSupabaseSettings } from "@/lib/supabase/settings";

const buttonStyle =
  "cursor-pointer rounded-lg bg-foreground px-4 py-2 font-medium text-background";

export async function AccountPanel({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error: signInError } = await searchParams;
  if (!getSupabaseSettings()) {
    return <p>Supabase isn&apos;t connected yet. Fill in .env.local, then restart the app.</p>;
  }

  const session = await getSession();
  if (session.status === "unreachable") return <NotSignedIn status="unreachable" />;
  if (session.status === "signed-out") {
    return (
      <form action={signInWithGitHub}>
        {signInError && (
          <p role="alert" className="mb-3 text-red-700 dark:text-red-400">
            Sign-in didn&apos;t work. Please try again.
          </p>
        )}
        <button className={buttonStyle}>Sign in with GitHub</button>
      </form>
    );
  }

  // Row Level Security means this only counts the signed-in user's attempts.
  const { supabase, user } = session;
  const { count, error } = await supabase
    .from("attempts")
    .select("id", { count: "exact", head: true });

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="font-medium">Signed in as {user.email ?? "a GitHub user"}</p>
        <p className="text-zinc-600 dark:text-zinc-400">
          {error ? "Couldn't load your attempts." : `Attempts saved: ${count ?? 0}`}
        </p>
        <nav aria-label="Your pages" className="mt-2 flex flex-wrap gap-4">
          <Link href="/today" className="underline">
            Today&apos;s plan
          </Link>
          <Link href="/log" className="underline">
            Log an attempt
          </Link>
          <Link href="/redo" className="underline">
            Blind redo
          </Link>
          <Link href="/attempts" className="underline">
            My attempts
          </Link>
          <Link href="/import" className="underline">
            Import attempts
          </Link>
        </nav>
      </div>
      <form action={signOut}>
        <button className={buttonStyle}>Sign out</button>
      </form>
    </div>
  );
}
