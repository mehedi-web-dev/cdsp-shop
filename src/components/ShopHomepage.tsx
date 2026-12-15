"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useShop } from "@/context/ShopContext";
import {
  fetchStorefrontCategories,
  fetchStorefrontProducts,
} from "@/services/catalogService";
import type { Category, Product } from "@/types/shop";
import { CategorySection } from "./CategorySection";
import { FeaturedProducts } from "./FeaturedProducts";
import { HeroSection } from "./HeroSection";
import { Newsletter } from "./Newsletter";
import { PromotionalBanner } from "./PromotionalBanner";

export function ShopHomepage() {
  const { wishlistIds, toggleWishlist, addToCart } = useShop();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchStorefrontProducts({ limit: 50 }),
      fetchStorefrontCategories(),
    ])
      .then(([liveProducts, liveCategories]) => {
        if (!active) return;
        setProducts(liveProducts);
        setCategories(liveCategories);
      })
      .catch(() => {
        // Leave empty if backend is unreachable
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isLoading || typeof window === "undefined") return;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const target = document.getElementById(hash);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isLoading]);

  const activeProducts = products.filter((p) => p.isActive !== false);

  const categoriesWithCounts = categories.map((cat) => {
    const count = activeProducts.filter(
      (p) =>
        (p.categoryId && p.categoryId === cat.id) ||
        (p.categorySlug && p.categorySlug === cat.slug) ||
        p.category === cat.name
    ).length;
    return { ...cat, itemCount: count };
  });

  const featuredProducts = activeProducts
    .filter((p) => p.section === "featured")
    .slice(0, 4);

  const newArrivals = [...activeProducts]
    .sort((a, b) => {
      const aTime = a.createdAt ? Date.parse(a.createdAt) : 0;
      const bTime = b.createdAt ? Date.parse(b.createdAt) : 0;
      return bTime - aTime;
    })
    .slice(0, 4);

  return (
    <>
      <HeroSection />
      {categoriesWithCounts.length > 0 && (
        <CategorySection categories={categoriesWithCounts} />
      )}

      {isLoading ? (
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-16 text-sm text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>Loading products...</span>
        </div>
      ) : (
        <>
          {featuredProducts.length > 0 && (
            <FeaturedProducts
              id="featured"
              eyebrow="Editor's Picks"
              title="Featured Products"
              subtitle="Standout essentials designed for daily performance and timeless style."
              products={featuredProducts}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onAddToCart={addToCart}
            />
          )}
          {newArrivals.length > 0 && (
            <FeaturedProducts
              id="new-arrivals"
              eyebrow="Just Landed"
              title="New Arrivals"
              subtitle="Fresh releases across workspace, audio, apparel, and modern home."
              products={newArrivals}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onAddToCart={addToCart}
            />
          )}
          <PromotionalBanner />
        </>
      )}

      <Newsletter />
    </>
  );
}
