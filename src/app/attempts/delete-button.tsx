"use client";

import { useState, useTransition } from "react";
import { buttonStyle, errorStyle, linkStyle, secondaryButtonStyle } from "@/components/styles";
import { deleteAttempt } from "./actions";

// Asks first. Nothing is deleted until the second button is pressed.
export function DeleteButton({ id, label }: { id: number; label: string }) {
  const [asking, setAsking] = useState(false);
  const [asked, setAsked] = useState(false); // to give focus back after "Keep it"
  const [problem, setProblem] = useState("");
  const [isDeleting, startDeleting] = useTransition();

  function remove() {
    startDeleting(async () => {
      try {
        const result = await deleteAttempt(id);
        // On success the page reloads its list and this row disappears.
        setProblem(result.ok ? "" : result.message);
      } catch {
        setProblem("Couldn't reach the app. Please try again.");
      }
    });
  }

  if (!asking) {
    return (
      <button
        type="button"
        aria-label={label}
        autoFocus={asked}
        onClick={() => {
          setAsking(true);
          setAsked(true);
        }}
        className={`cursor-pointer ${linkStyle}`}
      >
        Delete
      </button>
    );
  }
  return (
    <div className="w-full space-y-2">
      <p className="font-medium">Delete this attempt? This can&apos;t be undone.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={isDeleting} onClick={remove} className={buttonStyle}>
          {isDeleting ? "Deleting…" : "Yes, delete"}
        </button>
        <button type="button" autoFocus disabled={isDeleting} onClick={() => setAsking(false)} className={secondaryButtonStyle}>
          Keep it
        </button>
      </div>
      {problem && <p role="alert" className={errorStyle}>{problem}</p>}
    </div>
  );
}
