"use client";

import { signOut } from "@/app/auth/actions";
import { useReady } from "@/components/browser-values";
import { secondaryButtonStyle } from "@/components/styles";
import { clearSaved } from "@/lib/drafts";

// Signing out also removes this browser's drafts and timers, so the next
// person to sign in here doesn't see them.
export function SignOutButton() {
  const ready = useReady();
  return (
    <form action={signOut} onSubmit={() => clearSaved(localStorage)}>
      <button disabled={!ready} className={secondaryButtonStyle}>
        Sign out
      </button>
    </form>
  );
}
