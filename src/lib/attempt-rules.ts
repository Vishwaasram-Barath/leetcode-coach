// Only what you reported yourself can be edited. Blind redo results and other
// tracked attempts stay as they happened. Any attempt can be deleted.
export function canEdit(attempt: { source: string; is_blind_redo: boolean }) {
  return attempt.source === "self-reported" && !attempt.is_blind_redo;
}
