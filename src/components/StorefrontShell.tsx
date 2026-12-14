"use client";

import { useShop } from "@/context/ShopContext";
import { AnnouncementBar } from "./AnnouncementBar";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const { cartCount, wishlistIds } = useShop();

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <AnnouncementBar />
      <Header cartCount={cartCount} wishlistCount={wishlistIds.length} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
