"use client";

import {
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useShop } from "@/context/ShopContext";
import { CATEGORIES as DEFAULT_CATEGORIES } from "@/data/shop";
import type { Category, Product } from "@/types/shop";
import { ProductCard } from "./ProductCard";

type SortOption = "newest" | "price-asc" | "price-desc";
type PriceRange = "all" | "under-2000" | "2000-3500" | "over-3500";

interface ProductCatalogProps {
  eyebrow?: string;
  title: string;
  description: string;
  products: Product[];
  categories?: Category[];
  showCategoryFilter?: boolean;
  initialQuery?: string;
  itemsPerPage?: number;
}

const PRICE_RANGES: { value: PriceRange; label: string }[] = [
  { value: "all", label: "All Prices" },
  { value: "under-2000", label: "Under ৳2,000" },
  { value: "2000-3500", label: "৳2,000 – ৳3,500" },
  { value: "over-3500", label: "৳3,500+" },
];

export function ProductCatalog({
  eyebrow = "CDSP Catalog",
  title,
  description,
  products,
  categories = DEFAULT_CATEGORIES,
  showCategoryFilter = true,
  initialQuery = "",
  itemsPerPage = 8,
}: ProductCatalogProps) {
  const { wishlistIds, toggleWishlist, addToCart } = useShop();

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductType, setSelectedProductType] = useState("all");
  const [selectedSize, setSelectedSize] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const availableProductTypes = useMemo(() => {
    const types = new Set<string>();
    for (const p of products) {
      if (p.productType) types.add(p.productType);
      for (const t of p.tags ?? []) {
        if (t) types.add(t);
      }
    }
    return Array.from(types).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const availableSizes = useMemo(() => {
    const sizes = new Set<string>();
    for (const p of products) {
      for (const s of p.sizes ?? []) {
        if (s) sizes.add(s);
      }
    }
    return Array.from(sizes);
  }, [products]);

  const availableBrands = useMemo(() => {
    const brands = new Set<string>();
    for (const p of products) {
      if (p.brand) brands.add(p.brand);
    }
    return Array.from(brands).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedProductType !== "all" ||
    selectedSize !== "all" ||
    selectedBrand !== "all" ||
    priceRange !== "all" ||
    inStockOnly ||
    sortBy !== "newest";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedProductType("all");
    setSelectedSize("all");
    setSelectedBrand("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("newest");
    setCurrentPage(1);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.description.toLowerCase().includes(q) &&
        !product.category.toLowerCase().includes(q) &&
        !(product.brand || "").toLowerCase().includes(q) &&
        !(product.productType || "").toLowerCase().includes(q) &&
        !(product.tags ?? []).some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }

      if (
        showCategoryFilter &&
        selectedCategory !== "all" &&
        product.category !== selectedCategory
      ) {
        return false;
      }

      if (selectedProductType !== "all") {
        const target = selectedProductType.toLowerCase();
        const matchesType =
          (product.productType || "").toLowerCase() === target ||
          (product.tags ?? []).some((t) => t.toLowerCase() === target);
        if (!matchesType) return false;
      }

      if (
        selectedSize !== "all" &&
        !(product.sizes ?? []).some(
          (s) => s.toLowerCase() === selectedSize.toLowerCase()
        )
      ) {
        return false;
      }

      if (
        selectedBrand !== "all" &&
        (product.brand || "").toLowerCase() !== selectedBrand.toLowerCase()
      ) {
        return false;
      }

      if (priceRange === "under-2000" && product.price >= 2000) return false;
      if (
        priceRange === "2000-3500" &&
        (product.price < 2000 || product.price > 3500)
      ) {
        return false;
      }
      if (priceRange === "over-3500" && product.price <= 3500) return false;

      if (inStockOnly && !product.inStock) return false;

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => {
        const aNew = a.section === "new-arrivals" ? 1 : 0;
        const bNew = b.section === "new-arrivals" ? 1 : 0;
        return bNew - aNew;
      });
    }

    return sorted;
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedProductType,
    selectedSize,
    selectedBrand,
    priceRange,
    inStockOnly,
    sortBy,
    showCategoryFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Page header */}
      <div className="border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
          {eyebrow}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
              {description}
            </p>
          </div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </div>
      </div>

      {/* Filters & Sorting Toolbar */}
      {products.length > 0 && (
        <div className="mt-8 space-y-4 rounded-2xl border border-zinc-200 bg-stone-50/70 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {/* Search */}
            <div className="relative lg:col-span-4">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Filter by keyword..."
                aria-label="Filter products by keyword"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-3 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-400"
              />
            </div>

            {/* Category filter */}
            {showCategoryFilter && (
              <div className="lg:col-span-3">
                <label htmlFor="category-filter" className="sr-only">
                  Filter by category
                </label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Price range */}
            <div
              className={
                showCategoryFilter ? "lg:col-span-2" : "lg:col-span-3"
              }
            >
              <label htmlFor="price-filter" className="sr-only">
                Filter by price range
              </label>
              <select
                id="price-filter"
                value={priceRange}
                onChange={(e) => {
                  setPriceRange(e.target.value as PriceRange);
                  setCurrentPage(1);
                }}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                {PRICE_RANGES.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div
              className={
                showCategoryFilter ? "lg:col-span-3" : "lg:col-span-5"
              }
            >
              <label htmlFor="sort-select" className="sr-only">
                Sort products
              </label>
              <div className="relative flex items-center">
                <SlidersHorizontal
                  className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400"
                  aria-hidden="true"
                />
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setCurrentPage(1);
                  }}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {(availableProductTypes.length > 0 ||
            availableSizes.length > 0 ||
            availableBrands.length > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {availableProductTypes.length > 0 && (
                <div>
                  <label htmlFor="type-filter" className="sr-only">
                    Filter by product type
                  </label>
                  <select
                    id="type-filter"
                    value={selectedProductType}
                    onChange={(e) => {
                      setSelectedProductType(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="all">All Product Types</option>
                    {availableProductTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {availableSizes.length > 0 && (
                <div>
                  <label htmlFor="size-filter" className="sr-only">
                    Filter by size
                  </label>
                  <select
                    id="size-filter"
                    value={selectedSize}
                    onChange={(e) => {
                      setSelectedSize(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="all">All Sizes</option>
                    {availableSizes.map((s) => (
                      <option key={s} value={s}>
                        Size: {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {availableBrands.length > 0 && (
                <div>
                  <label htmlFor="brand-filter" className="sr-only">
                    Filter by brand
                  </label>
                  <select
                    id="brand-filter"
                    value={selectedBrand}
                    onChange={(e) => {
                      setSelectedBrand(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="all">All Brands</option>
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setCurrentPage(1);
                }}
                className="h-4 w-4 rounded border-zinc-300 accent-emerald-600"
              />
              <span>In-stock items only</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Product Grid or Empty State */}
      {paginatedProducts.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={toggleWishlist}
                onAddToCart={addToCart}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-6 sm:flex-row dark:border-zinc-800"
            >
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Page <span className="font-semibold text-zinc-900 dark:text-white">{safePage}</span> of{" "}
                <span className="font-semibold text-zinc-900 dark:text-white">{totalPages}</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-zinc-200 px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const active = pageNum === safePage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                        active
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                          : "border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-zinc-200 px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </nav>
          )}
        </>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-stone-50/50 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <PackageOpen className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-zinc-950 dark:text-white">
            {products.length === 0
              ? "No products in this category yet"
              : "No matching products found"}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
            {products.length === 0
              ? "New seasonal arrivals are being curated for this department. Explore our full catalog in the meantime."
              : "Try adjusting your search keywords, price range, or availability filters."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Clear Filters</span>
              </button>
            )}
            <Link
              href="/products"
              className="inline-flex h-10 items-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Browse All Products
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
