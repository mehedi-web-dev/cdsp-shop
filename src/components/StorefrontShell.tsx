"use client";

import { usePathname } from "next/navigation";
import { useShop } from "@/context/ShopContext";
import { AnnouncementBar } from "./AnnouncementBar";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { WhatsAppFloat } from "./WhatsAppFloat";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { cartCount, wishlistIds } = useShop();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <AnnouncementBar />
      <Header cartCount={cartCount} wishlistCount={wishlistIds.length} />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
