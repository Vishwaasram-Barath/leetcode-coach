import { evidenceInfo, type Evidence } from "@/lib/evidence";

const colours: Record<Evidence, string> = {
  "self-reported": "bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100",
  tracked: "bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100",
  proven: "bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100",
};

export function EvidenceBadge({ evidence }: { evidence: Evidence }) {
  return (
    <span
      className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium ${colours[evidence]}`}
    >
      {evidenceInfo[evidence].label}
    </span>
  );
}
