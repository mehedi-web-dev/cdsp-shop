import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { OfflineRetryButton } from "@/components/OfflineRetryButton";

export const metadata: Metadata = {
  title: "Offline — CDSP Shop",
  description: "You are currently offline.",
};

export default function OfflinePage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <BrandLogo showTagline={true} />

      <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-stone-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        <WifiOff className="h-8 w-8" aria-hidden="true" />
      </div>

      <h1 className="mt-6 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
        You&apos;re currently offline
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
        We couldn&apos;t reach the CDSP Shop server. Please check your internet
        connection and try again. Cart, checkout, and order updates require an
        active connection.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <OfflineRetryButton />
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
