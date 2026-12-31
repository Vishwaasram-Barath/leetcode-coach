// How sure are we about a result? These are the only three allowed values.
export type Evidence = "self-reported" | "tracked" | "proven";

// The wording for each label lives here, so every page says the same thing.
export const evidenceInfo: Record<Evidence, { label: string; meaning: string }> = {
  "self-reported": {
    label: "Self-reported",
    meaning: "You told us how it went.",
  },
  tracked: {
    label: "Tracked",
    meaning: "Done in the app, with any hints logged.",
  },
  proven: {
    label: "Proven",
    meaning: "Two blind redos on separate days.",
  },
};
