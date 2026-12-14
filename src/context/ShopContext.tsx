"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

interface ShopContextValue {
  cartCount: number;
  wishlistIds: string[];
  addToCart: (productId: string, quantity?: number) => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [cartCount, setCartCount] = useState(2);
  const [wishlistIds, setWishlistIds] = useState<string[]>(["prod-1"]);

  const addToCart = useCallback((_productId: string, quantity = 1) => {
    setCartCount((prev) => prev + Math.max(1, quantity));
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const value = useMemo(
    () => ({
      cartCount,
      wishlistIds,
      addToCart,
      toggleWishlist,
      isWishlisted,
    }),
    [cartCount, wishlistIds, addToCart, toggleWishlist, isWishlisted]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return ctx;
}
