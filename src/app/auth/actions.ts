"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function signInWithGitHub() {
  const supabase = await createSupabaseClient();
  const origin = (await headers()).get("origin");
  if (!supabase || !origin) redirect("/?error=sign-in");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/?error=sign-in");

  redirect(data.url); // GitHub asks the user to approve
}

export async function signOut() {
  const supabase = await createSupabaseClient();
  // "local" signs out this browser only, not the user's other computers.
  await supabase?.auth.signOut({ scope: "local" });
  redirect("/");
}
