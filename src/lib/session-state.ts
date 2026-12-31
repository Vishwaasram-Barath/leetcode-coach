import {
  isAuthRetryableFetchError,
  type JwtPayload,
  type SupabaseClient,
} from "@supabase/supabase-js";

// Who is asking? There are three answers, not two: "we couldn't ask" is not
// the same as "you are signed out".

// True when the error means Supabase couldn't answer. Other errors, such as a
// rejected or expired session, really do mean signed out.
export function couldNotCheck(error: unknown) {
  if (isAuthRetryableFetchError(error)) return true; // no network, or a gateway error
  const { name, status } = (error ?? {}) as { name?: string; status?: number };
  return name === "AuthUnknownError" || (status ?? 0) >= 500;
}

// Two separate shapes, so TypeScript can rule them out one at a time.
export type NoUser = { status: "signed-out" } | { status: "unreachable" };

export async function checkSession<Client extends Pick<SupabaseClient, "auth">>(
  supabase: Client,
): Promise<{ status: "signed-in"; supabase: Client; user: JwtPayload } | NoUser> {
  const { data, error } = await supabase.auth.getClaims();
  if (data) return { status: "signed-in", supabase, user: data.claims };
  return couldNotCheck(error) ? { status: "unreachable" } : { status: "signed-out" };
}

export const cannotConnect = "Can't connect right now. Check your connection, then try again.";

// What a server action says when it can't go ahead.
export function sessionProblem(status: "signed-out" | "unreachable") {
  return status === "unreachable" ? `${cannotConnect} Nothing was changed.` : "Please sign in again.";
}
