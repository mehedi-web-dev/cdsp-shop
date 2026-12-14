"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthServiceError } from "@/services/authService";
import {
  addToCartApi,
  clearCartApi,
  getCart,
  removeCartItemApi,
  updateCartItemApi,
} from "@/services/cartService";
import {
  addToWishlistApi,
  getWishlist,
  removeFromWishlistApi,
} from "@/services/wishlistService";
import type {
  BackendProduct,
  CartData,
  CartItem,
  CartVariantSelection,
  WishlistData,
} from "@/types/cart";

interface ShopContextValue {
  cartItems: CartItem[];
  wishlistItems: BackendProduct[];
  wishlistIds: string[];
  cartCount: number;
  wishlistCount: number;
  subtotal: number;
  isCartLoading: boolean;
  isWishlistLoading: boolean;
  cartError: string | null;
  wishlistError: string | null;
  addToCart: (
    productId: string,
    quantity?: number,
    variant?: CartVariantSelection
  ) => Promise<void>;
  updateCartQuantity: (
    productId: string,
    quantity: number,
    variant?: CartVariantSelection
  ) => Promise<void>;
  removeFromCart: (
    productId: string,
    variant?: CartVariantSelection
  ) => Promise<void>;
  clearCart: () => Promise<void>;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [subtotal, setSubtotal] = useState(0);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);

  const [wishlistItems, setWishlistItems] = useState<BackendProduct[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [wishlistError, setWishlistError] = useState<string | null>(null);

  const loadedUserIdRef = useRef<string | null>(null);

  const applyCart = useCallback((cart: CartData) => {
    setCartItems(cart.items ?? []);
    setCartCount(cart.totalItems ?? 0);
    setSubtotal(cart.subtotal ?? 0);
    setCartError(null);
  }, []);

  const applyWishlist = useCallback((wishlist: WishlistData) => {
    setWishlistItems(wishlist.products ?? []);
    setWishlistCount(wishlist.totalItems ?? 0);
    setWishlistError(null);
  }, []);

  const resetPrivateState = useCallback(() => {
    setCartItems([]);
    setCartCount(0);
    setSubtotal(0);
    setCartError(null);
    setWishlistItems([]);
    setWishlistCount(0);
    setWishlistError(null);
    loadedUserIdRef.current = null;
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      resetPrivateState();
      return;
    }

    setIsCartLoading(true);
    try {
      const cart = await getCart();
      applyCart(cart);
    } catch (error) {
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        resetPrivateState();
        return;
      }
      setCartError(
        error instanceof Error ? error.message : "Unable to load your cart."
      );
    } finally {
      setIsCartLoading(false);
    }
  }, [isAuthenticated, applyCart, resetPrivateState]);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      resetPrivateState();
      return;
    }

    setIsWishlistLoading(true);
    try {
      const wishlist = await getWishlist();
      applyWishlist(wishlist);
    } catch (error) {
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        resetPrivateState();
        return;
      }
      setWishlistError(
        error instanceof Error ? error.message : "Unable to load your wishlist."
      );
    } finally {
      setIsWishlistLoading(false);
    }
  }, [isAuthenticated, applyWishlist, resetPrivateState]);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!isAuthenticated || !user?._id) {
      loadedUserIdRef.current = null;
      return;
    }

    if (loadedUserIdRef.current === user._id) {
      return;
    }

    loadedUserIdRef.current = user._id;
    void refreshCart();
    void refreshWishlist();
  }, [
    isAuthLoading,
    isAuthenticated,
    user?._id,
    refreshCart,
    refreshWishlist,
  ]);

  const requireAuth = useCallback(() => {
    if (!isAuthenticated) {
      throw new AuthServiceError(
        "Please sign in to manage your cart and wishlist.",
        "AUTH_ERROR",
        401
      );
    }
  }, [isAuthenticated]);

  const addToCart = useCallback(
    async (
      productId: string,
      quantity = 1,
      variant?: CartVariantSelection
    ) => {
      requireAuth();
      const cart = await addToCartApi(productId, quantity, variant);
      applyCart(cart);
    },
    [requireAuth, applyCart]
  );

  const updateCartQuantity = useCallback(
    async (
      productId: string,
      quantity: number,
      variant?: CartVariantSelection
    ) => {
      requireAuth();
      const cart = await updateCartItemApi(productId, quantity, variant);
      applyCart(cart);
    },
    [requireAuth, applyCart]
  );

  const removeFromCart = useCallback(
    async (productId: string, variant?: CartVariantSelection) => {
      requireAuth();
      const cart = await removeCartItemApi(productId, variant);
      applyCart(cart);
    },
    [requireAuth, applyCart]
  );

  const clearCart = useCallback(async () => {
    requireAuth();
    const cart = await clearCartApi();
    applyCart(cart);
  }, [requireAuth, applyCart]);

  const addToWishlist = useCallback(
    async (productId: string) => {
      requireAuth();
      const wishlist = await addToWishlistApi(productId);
      applyWishlist(wishlist);
    },
    [requireAuth, applyWishlist]
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      requireAuth();
      const wishlist = await removeFromWishlistApi(productId);
      applyWishlist(wishlist);
    },
    [requireAuth, applyWishlist]
  );

  const exposedCartItems = useMemo(
    () => (isAuthenticated ? cartItems : []),
    [isAuthenticated, cartItems]
  );
  const exposedWishlistItems = useMemo(
    () => (isAuthenticated ? wishlistItems : []),
    [isAuthenticated, wishlistItems]
  );
  const wishlistIds = useMemo(
    () => exposedWishlistItems.map((item) => item._id),
    [exposedWishlistItems]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (isWishlisted(productId)) {
        await removeFromWishlist(productId);
      } else {
        await addToWishlist(productId);
      }
    },
    [isWishlisted, removeFromWishlist, addToWishlist]
  );

  const value = useMemo(
    () => ({
      cartItems: exposedCartItems,
      wishlistItems: exposedWishlistItems,
      wishlistIds,
      cartCount: isAuthenticated ? cartCount : 0,
      wishlistCount: isAuthenticated ? wishlistCount : 0,
      subtotal: isAuthenticated ? subtotal : 0,
      isCartLoading,
      isWishlistLoading,
      cartError: isAuthenticated ? cartError : null,
      wishlistError: isAuthenticated ? wishlistError : null,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isWishlisted,
      refreshCart,
      refreshWishlist,
    }),
    [
      isAuthenticated,
      exposedCartItems,
      exposedWishlistItems,
      wishlistIds,
      cartCount,
      wishlistCount,
      subtotal,
      isCartLoading,
      isWishlistLoading,
      cartError,
      wishlistError,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isWishlisted,
      refreshCart,
      refreshWishlist,
    ]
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
