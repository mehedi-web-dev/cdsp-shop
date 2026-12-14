"use client";

import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { ANNOUNCEMENTS } from "@/data/shop";

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || ANNOUNCEMENTS.length === 0) {
    return null;
  }

  const prev = () =>
    setIndex((current) =>
      current === 0 ? ANNOUNCEMENTS.length - 1 : current - 1
    );
  const next = () =>
    setIndex((current) =>
      current === ANNOUNCEMENTS.length - 1 ? 0 : current + 1
    );

  return (
    <div
      role="region"
      aria-label="Store announcements"
      className="bg-zinc-950 text-zinc-100 border-b border-zinc-800"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous announcement"
          className="hidden rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <p className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center font-medium tracking-wide">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
          <span className="truncate">{ANNOUNCEMENTS[index]}</span>
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={next}
            aria-label="Next announcement"
            className="hidden rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
