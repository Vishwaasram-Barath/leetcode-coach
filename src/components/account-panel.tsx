import Link from "next/link";
import { signInWithGitHub } from "@/app/auth/actions";
import { NotSignedIn } from "@/components/not-signed-in";
import { SignOutButton } from "@/components/sign-out-button";
import { buttonStyle, errorStyle, linkStyle } from "@/components/styles";
import { getSession } from "@/lib/supabase/server";
import { getSupabaseSettings } from "@/lib/supabase/settings";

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
      <form action={signInWithGitHub} className="basis-full">
        <p className="mb-5 max-w-xl text-lg text-muted">
          An accepted answer doesn&apos;t show how much help you had. Work through the NeetCode 150, redo
          problems without notes, and see which ones you can really solve.
        </p>
        {signInError && (
          <p role="alert" className={`mb-3 ${errorStyle}`}>
            Sign-in didn&apos;t work. Please try again.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <button className={buttonStyle}>Sign in with GitHub</button>
          <Link href="/guide" className={linkStyle}>
            How it works
          </Link>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="text-sm text-muted">Signed in as {session.user.email ?? "a GitHub user"}</p>
      <SignOutButton />
    </div>
  );
}
