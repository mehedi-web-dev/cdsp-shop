"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchStorefrontProducts } from "@/services/catalogService";
import type { Product } from "@/types/shop";
import { formatCurrency } from "@/utils/currency";

interface SearchBarProps {
  className?: string;
  onSelectProduct?: (productId: string) => void;
}

export function SearchBar({ className = "", onSelectProduct }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      fetchStorefrontProducts({ search: trimmed, limit: 5 })
        .then((items) => {
          if (active) setResults(items);
        })
        .catch(() => {
          if (active) setResults([]);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const showDropdown = focused && query.trim().length > 0;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setFocused(false);
    router.push(`/products?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className={`relative w-full ${className}`}>
      <form
        role="search"
        onSubmit={handleSubmit}
        className="relative flex items-center"
      >
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (!val.trim()) setResults([]);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search headphones, lamps, apparel..."
          aria-label="Search products"
          className="h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-500 transition-all focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400 dark:focus:border-zinc-400 dark:focus:bg-zinc-950"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        >
          {results.length > 0 ? (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {results.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/products/${product.slug}`}
                    onMouseDown={() => {
                      onSelectProduct?.(product.id);
                      setFocused(false);
                    }}
                    className="flex items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
                  >
                    <div>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        {product.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {product.category}
                      </p>
                    </div>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(product.price)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No products matching &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
