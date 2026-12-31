import type { SupabaseClient } from "@supabase/supabase-js";
import { isMissingTable, type Link, type Tag } from "./mistakes";

export const notSetUp = "Mistake tags need 0005_mistakes.sql to be run in Supabase.";

// The tag list, or a message saying why there isn't one. The rest of the app
// carries on without tags.
export async function loadTags(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("mistake_tags").select("id, name").order("id");
  if (error) {
    const message = isMissingTable(error) ? notSetUp : "Couldn't load the mistake tags.";
    return { tags: null, message };
  }
  return { tags: data as Tag[], message: null };
}

export type LoadedTags = Awaited<ReturnType<typeof loadTags>>;

// All of the signed-in user's links, 1,000 at a time. Null if loading fails.
export async function loadLinks(supabase: SupabaseClient) {
  const all: Link[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("attempt_mistakes")
      .select("attempt_id, tag_id")
      .order("attempt_id")
      .order("tag_id")
      .range(from, from + 999);
    if (error) return null;
    all.push(...data);
    if (data.length < 1000) return all;
  }
}

// Replaces the tags on one attempt. Row Level Security refuses other people's.
export async function saveTags(supabase: SupabaseClient, attemptId: number, tagIds: number[]) {
  const removed = await supabase.from("attempt_mistakes").delete().eq("attempt_id", attemptId);
  if (removed.error) return false;
  if (tagIds.length === 0) return true;
  const rows = tagIds.map((tag_id) => ({ attempt_id: attemptId, tag_id }));
  const added = await supabase.from("attempt_mistakes").insert(rows);
  return !added.error;
}
