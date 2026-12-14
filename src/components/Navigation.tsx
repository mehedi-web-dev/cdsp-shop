import Link from "next/link";
import { NAV_ITEMS } from "@/data/shop";

interface NavigationProps {
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}

export function Navigation({
  orientation = "horizontal",
  onNavigate,
}: NavigationProps) {
  if (orientation === "vertical") {
    return (
      <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <span>{item.label}</span>
            {item.badge && (
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {item.badge}
              </span>
            )}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-4 2xl:gap-6 lg:flex"
    >
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className="group relative inline-flex items-center gap-1.5 whitespace-nowrap py-1 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        >
          <span>{item.label}</span>
          {item.badge && (
            <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              {item.badge}
            </span>
          )}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 -bottom-0.5 h-0.5 scale-x-0 rounded-full bg-zinc-900 transition-transform duration-200 group-hover:scale-x-100 dark:bg-white"
          />
        </Link>
      ))}
    </nav>
  );
}
