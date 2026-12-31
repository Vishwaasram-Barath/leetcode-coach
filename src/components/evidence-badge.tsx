import { evidenceInfo, type Evidence } from "@/lib/evidence";

const colours: Record<Evidence, string> = {
  "self-reported": "bg-raised text-ink",
  tracked: "bg-ink text-page",
  proven: "bg-proven text-on-proven",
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
