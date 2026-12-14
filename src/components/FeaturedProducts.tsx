import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CartVariantSelection } from "@/types/cart";
import type { Product } from "@/types/shop";
import { ProductCard } from "./ProductCard";

interface FeaturedProductsProps {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => Promise<void> | void;
  onAddToCart: (
    productId: string,
    quantity?: number,
    variant?: CartVariantSelection
  ) => Promise<void> | void;
}

export function FeaturedProducts({
  id,
  eyebrow,
  title,
  subtitle,
  products,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}: FeaturedProductsProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            {eyebrow}
          </p>
          <h2
            id={`${id}-heading`}
            className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white"
          >
            {title}
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {subtitle}
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        >
          <span>Shop all</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isWishlisted={wishlistIds.includes(product.id)}
            onToggleWishlist={onToggleWishlist}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  );
}
