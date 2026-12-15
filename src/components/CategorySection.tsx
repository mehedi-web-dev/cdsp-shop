import {
  ArrowUpRight,
  Backpack,
  Headphones,
  Lamp,
  Laptop,
  Shirt,
  Trophy,
  Watch,
} from "lucide-react";
import Link from "next/link";
import { CATEGORIES as DEFAULT_CATEGORIES } from "@/data/shop";
import type { Category } from "@/types/shop";

const ICON_MAP: Record<Category["iconName"], typeof Headphones> = {
  Headphones,
  Laptop,
  Shirt,
  Lamp,
  Watch,
  Backpack,
  Trophy,
};

interface CategorySectionProps {
  categories?: Category[];
}

export function CategorySection({
  categories = DEFAULT_CATEGORIES,
}: CategorySectionProps) {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            Browse by Department
          </p>
          <h2
            id="categories-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
          >
            Featured Categories
          </h2>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        >
          <span>View all collections</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const Icon = ICON_MAP[category.iconName];
          return (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group relative flex items-center justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${category.accentClass}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-950 dark:text-white">
                    {category.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {category.tagline}
                  </p>
                  {category.itemCount > 0 && (
                    <p className="mt-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {category.itemCount}{" "}
                      {category.itemCount === 1 ? "product" : "products"}
                    </p>
                  )}
                </div>
              </div>

              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition-all group-hover:border-zinc-950 group-hover:bg-zinc-950 group-hover:text-white dark:border-zinc-700 dark:text-zinc-400 dark:group-hover:border-white dark:group-hover:bg-white dark:group-hover:text-zinc-950"
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
