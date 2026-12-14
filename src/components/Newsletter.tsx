"use client";

import { CheckCircle2, Mail } from "lucide-react";
import { useState } from "react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="border-t border-zinc-200 bg-stone-100/70 dark:border-zinc-800 dark:bg-zinc-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>

          <h2
            id="newsletter-heading"
            className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
          >
            Join the CDSP Shop Dispatch
          </h2>
          <p className="mt-2 text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
            Get early access to limited product drops, curated gift guides, and
            15% off your first order.
          </p>

          {submitted ? (
            <div
              role="status"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>You&apos;re subscribed! Watch your inbox for CDSP15.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-full border border-zinc-300 bg-white px-5 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10 sm:max-w-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-400 dark:focus:border-white"
              />
              <button
                type="submit"
                className="h-12 shrink-0 rounded-full bg-zinc-950 px-7 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Subscribe
              </button>
            </form>
          )}

          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            No spam, ever. Unsubscribe in one click.
          </p>
        </div>
      </div>
    </section>
  );
}
