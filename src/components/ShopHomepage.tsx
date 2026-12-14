"use client";

import { useShop } from "@/context/ShopContext";
import { PRODUCTS } from "@/data/shop";
import { CategorySection } from "./CategorySection";
import { FeaturedProducts } from "./FeaturedProducts";
import { HeroSection } from "./HeroSection";
import { Newsletter } from "./Newsletter";
import { PromotionalBanner } from "./PromotionalBanner";

export function ShopHomepage() {
  const { wishlistIds, toggleWishlist, addToCart } = useShop();

  const featuredProducts = PRODUCTS.filter((p) => p.section === "featured");
  const newArrivals = PRODUCTS.filter((p) => p.section === "new-arrivals");
  const bestSellers = PRODUCTS.filter((p) => p.section === "best-sellers");

  return (
    <>
      <HeroSection />
      <CategorySection />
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
      <PromotionalBanner />
      <FeaturedProducts
        id="best-sellers"
        eyebrow="Customer Favorites"
        title="Best-Selling Products"
        subtitle="Top-rated gear loved by thousands of CDSP Shop customers."
        products={bestSellers}
        wishlistIds={wishlistIds}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
      />
      <Newsletter />
    </>
  );
}
