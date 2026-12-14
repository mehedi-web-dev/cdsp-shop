export interface BackendCategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface BackendProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  stock: number;
  isActive: boolean;
  category?: BackendCategoryRef | string;
}

export interface CartItem {
  product: BackendProduct;
  quantity: number;
  lineTotal: number;
}

export interface CartData {
  _id?: string;
  user?: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  updatedAt?: string;
}

export interface CartResponse {
  success: boolean;
  message?: string;
  data: {
    cart: CartData;
  };
}

export interface WishlistData {
  _id?: string;
  user?: string;
  products: BackendProduct[];
  totalItems: number;
  updatedAt?: string;
}

export interface WishlistResponse {
  success: boolean;
  message?: string;
  data: {
    wishlist: WishlistData;
  };
}
