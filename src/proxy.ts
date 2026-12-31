import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseSettings } from "@/lib/supabase/settings";

// Runs before each page. Sign-in sessions expire quickly, so this renews
// them and saves the new session cookies in the browser.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const settings = getSupabaseSettings();
  if (!settings) return response;

  const supabase = createServerClient(settings.url, settings.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // These headers stop a session being cached and shown to someone else.
        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });

  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // Skip Next.js's own files and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
