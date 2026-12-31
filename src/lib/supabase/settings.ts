// Reads the two connection values from .env.local.
// Returns null when they are missing, so the app can show a helpful message.
export function getSupabaseSettings() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}
