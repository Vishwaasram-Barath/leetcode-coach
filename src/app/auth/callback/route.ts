import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createSupabaseClient } from "@/lib/supabase/server";

// After GitHub approves, the user lands here with a one-time code.
// We swap that code for a signed-in session.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const supabase = await createSupabaseClient();
  if (!code || !supabase) redirect("/?error=sign-in");

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  redirect(error ? "/?error=sign-in" : "/");
}
