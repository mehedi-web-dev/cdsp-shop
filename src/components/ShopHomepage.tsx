"use client";

import { useState } from "react";
import { PRODUCTS } from "@/data/shop";
import { AnnouncementBar } from "./AnnouncementBar";
import { CategorySection } from "./CategorySection";
import { FeaturedProducts } from "./FeaturedProducts";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { Newsletter } from "./Newsletter";
import { PromotionalBanner } from "./PromotionalBanner";

export function ShopHomepage() {
  const [cartCount, setCartCount] = useState(2);
  const [wishlistIds, setWishlistIds] = useState<string[]>(["prod-1"]);

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToCart = () => {
    setCartCount((prev) => prev + 1);
  };

  const featuredProducts = PRODUCTS.filter((p) => p.section === "featured");
  const newArrivals = PRODUCTS.filter((p) => p.section === "new-arrivals");
  const bestSellers = PRODUCTS.filter((p) => p.section === "best-sellers");

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <AnnouncementBar />
      <Header cartCount={cartCount} wishlistCount={wishlistIds.length} />

      <main className="flex-1">
        <HeroSection />
        <CategorySection />
        <FeaturedProducts
          id="featured"
          eyebrow="Editor's Picks"
          title="Featured Products"
          subtitle="Standout essentials designed for daily performance and timeless style."
          products={featuredProducts}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
        />
        <FeaturedProducts
          id="new-arrivals"
          eyebrow="Just Landed"
          title="New Arrivals"
          subtitle="Fresh releases across workspace, audio, apparel, and modern home."
          products={newArrivals}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
        />
        <PromotionalBanner />
        <FeaturedProducts
          id="best-sellers"
          eyebrow="Customer Favorites"
          title="Best-Selling Products"
          subtitle="Top-rated gear loved by thousands of CDSP Shop customers."
          products={bestSellers}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
        />
        <Newsletter />
      </main>

      <Footer />
    </div>
  );
}
