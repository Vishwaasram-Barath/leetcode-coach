import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getSupabaseSettings } from "./settings";

// Connects to Supabase as whoever is signed in. Make a new one per request,
// so one person's session is never reused for someone else.
export async function createSupabaseClient() {
  const cookieStore = await cookies();
  const settings = getSupabaseSettings();
  if (!settings) return null;

  // Supabase checks the clock to see if a session has expired. This tells
  // Next.js to run that check on each visit, never ahead of time.
  await io();

  return createServerClient(settings.url, settings.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pages can't save cookies. proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

// The connection plus the signed-in user, or null when nobody is signed in.
export async function getSignedIn() {
  const supabase = await createSupabaseClient();
  const user = (await supabase?.auth.getClaims())?.data?.claims;
  return supabase && user ? { supabase, user } : null;
}
