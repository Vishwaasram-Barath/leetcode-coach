"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { href: "/today", label: "Today" },
  { href: "/log", label: "Log" },
  { href: "/redo", label: "Blind redo" },
  { href: "/attempts", label: "Attempts" },
  { href: "/import", label: "Import" },
  { href: "/guide", label: "Guide" },
];

// The menu at the top of every page. The current page is highlighted.
export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 font-display text-lg font-bold">
          {/* Three small tiles: the map, in miniature. */}
          <span aria-hidden className="flex gap-0.5">
            <span className="h-4 w-2 rounded-sm bg-code" />
            <span className="h-4 w-2 rounded-sm bg-solved" />
            <span className="h-4 w-2 rounded-sm bg-action" />
          </span>
          LeetCode Coach
        </Link>
        <nav aria-label="Main" className="-mx-2 flex max-w-full overflow-x-auto">
          {pages.map(({ href, label }) => {
            const current = path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-11 shrink-0 items-center rounded-lg px-1.5 text-sm font-medium sm:px-3 ${
                  current ? "bg-raised text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
