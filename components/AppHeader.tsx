"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

// Shared top bar for the quiz, results and compare pages.
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="ShortlistAI home">
      {/* a road-sign style mark: yellow diamond with a dark centre */}
      <span className="flex h-8 w-8 rotate-45 items-center justify-center rounded-md bg-signal" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-sm bg-ink" />
      </span>
      <span className={`display text-xl ${light ? "text-white" : "text-ink"}`}>ShortlistAI</span>
    </Link>
  );
}

export function AppHeader({ onStartOver }: { onStartOver: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <Logo />
        <button
          type="button"
          onClick={onStartOver}
          className="flex min-h-10 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold text-ink transition-colors hover:border-ink"
        >
          <RotateCcw size={15} />
          Start over
        </button>
      </div>
    </header>
  );
}
