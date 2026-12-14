import { ArrowRight, Tag } from "lucide-react";

export function PromotionalBanner() {
  return (
    <section
      id="promo"
      aria-labelledby="promo-heading"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl bg-zinc-950 px-6 py-10 text-white shadow-xl sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(16,185,129,0.35),transparent_50%),radial-gradient(circle_at_15%_90%,rgba(59,130,246,0.22),transparent_50%)]"
        />

        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Seasonal Bundle Event • Up to 25% Off</span>
            </div>
            <h2
              id="promo-heading"
              className="text-2xl font-bold tracking-tight sm:text-4xl"
            >
              Build your complete desk &amp; travel kit.
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              Pair any workspace essential with an audio or carry piece and
              unlock automatic bundle pricing plus complimentary express
              shipping.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#best-sellers"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-zinc-950 transition-all hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Shop Bundle Deals</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <span className="rounded-full border border-white/20 px-4 py-3 text-xs font-medium text-zinc-300">
              Code: <strong className="text-white">CDSP15</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
