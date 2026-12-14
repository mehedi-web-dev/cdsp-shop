import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";

export function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-gradient-to-b from-stone-100 via-white to-white dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-950"
    >
      {/* Subtle decorative radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Left copy */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-zinc-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Season 04 Collection • Curated Everyday Gear</span>
          </div>

          <h1
            id="hero-heading"
            className="text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl lg:leading-[1.08] dark:text-white"
          >
            Design-forward essentials for{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
              work, home &amp; travel.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            Discover thoughtfully engineered audio, minimalist workspace tools,
            and durable everyday carry crafted to elevate your daily routine.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#featured"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-zinc-950 px-7 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <span>Shop Featured</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#new-arrivals"
              className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 bg-white px-7 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-900 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
            >
              Explore New Arrivals
            </a>
          </div>

          {/* Trust bar */}
          <div className="grid grid-cols-2 gap-4 border-t border-zinc-200/80 pt-6 sm:flex sm:items-center sm:gap-8 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <Truck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Free express shipping ৳2,000+</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>2-year CDSP warranty</span>
            </div>
          </div>
        </div>

        {/* Right visual showcase */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-950 p-6 text-white shadow-2xl sm:p-8 dark:border-zinc-800">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.28),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.22),transparent_55%)]"
            />

            <div className="relative flex flex-col justify-between gap-8">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-300 backdrop-blur-sm">
                  Flagship Drop
                </span>
                <span className="text-xs font-medium text-zinc-400">
                  Limited Stock
                </span>
              </div>

              {/* Studio Product Composition */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                  <div className="space-y-1.5">
                    <p className="text-xs uppercase tracking-wider text-zinc-400">
                      Audio &amp; Tech
                    </p>
                    <h2 className="text-lg font-semibold text-white sm:text-xl">
                      Aether Studio ANC
                    </h2>
                    <p className="text-sm text-zinc-300">
                      Spatial acoustics, 42h battery
                    </p>
                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-xl font-bold text-emerald-400">
                        ৳4,500
                      </span>
                      <span className="text-sm text-zinc-500 line-through">
                        ৳5,200
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 120 120"
                    aria-hidden="true"
                    className="h-24 w-24 shrink-0 text-white sm:h-28 sm:w-28"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="currentColor"
                      fillOpacity="0.06"
                    />
                    <path
                      d="M30 66v-6a30 30 0 0 1 60 0v6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <rect
                      x="22"
                      y="60"
                      width="16"
                      height="30"
                      rx="8"
                      fill="#10b981"
                    />
                    <rect
                      x="82"
                      y="60"
                      width="16"
                      height="30"
                      rx="8"
                      fill="#10b981"
                    />
                  </svg>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <p className="text-xs text-zinc-400">Electronics</p>
                  <p className="mt-1 font-semibold text-white">
                    ProFit Smartwatch
                  </p>
                  <p className="mt-2 text-sm font-bold text-emerald-400">
                    ৳3,800
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <p className="text-xs text-zinc-400">Carry</p>
                  <p className="mt-1 font-semibold text-white">
                    Canvas Backpack
                  </p>
                  <p className="mt-2 text-sm font-bold text-emerald-400">
                    ৳2,200
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-zinc-400">
                <span>4.9/5 average across 2,400+ verified reviews</span>
                <a
                  href="#best-sellers"
                  className="font-semibold text-white transition-colors hover:text-emerald-400"
                >
                  View top rated →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
