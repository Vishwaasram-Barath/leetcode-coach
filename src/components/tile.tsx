import Link from "next/link";
import { tileLabels, type TileState } from "@/lib/map-tile";

export const tileColours: Record<TileState, string> = {
  proven: "bg-action text-on-action",
  "one-pass": "border-2 border-one-pass text-ink",
  solved: "bg-solved text-on-solved",
  code: "bg-code text-on-code",
  unsolved: "border-2 border-dashed border-ink text-ink",
  untried: "border border-line text-muted",
};

// One problem on the map. Without a link it is only a picture (the sample).
export function Tile({
  number,
  title,
  state,
  href,
}: {
  number: number;
  title: string;
  state: TileState;
  href?: string;
}) {
  const className = `flex h-11 items-center justify-center rounded-lg font-mono text-sm font-medium ${tileColours[state]}`;
  const name = `${number}. ${title}: ${tileLabels[state]}`;
  if (!href) {
    return <span role="img" aria-label={name} title={name} className={className}>{number}</span>;
  }
  return (
    <Link href={href} aria-label={name} title={name} className={`${className} transition-transform hover:scale-110 motion-reduce:transition-none`}>
      {number}
    </Link>
  );
}

// A small square of the same colour, for the key and the progress bar.
export function Swatch({ state }: { state: TileState }) {
  return <span aria-hidden className={`inline-block size-4 shrink-0 rounded ${tileColours[state]}`} />;
}

export const tileGridStyle = "grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5";
