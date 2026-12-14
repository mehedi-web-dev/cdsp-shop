import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  badge = "CDSP Member Access",
  children,
}: AuthLayoutProps) {
  return (
    <section className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <ShieldCheck
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>{badge}</span>
          </Link>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
            {title}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {subtitle}
          </p>
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60">
          {children}
        </div>
      </div>
    </section>
  );
}
