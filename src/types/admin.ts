import type { Order, OrderStatus, PaymentStatus } from "@/types/order";

export interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminCategoryPayload {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

export interface AdminProductCategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface AdminRelatedProductRef {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  price?: number;
  images?: string[];
  isActive?: boolean;
}

export interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number | null;
  sku: string;
  stock: number;
  images: string[];
  category: AdminProductCategoryRef | string;
  brand?: string;
  tags?: string[];
  sizes?: string[];
  colors?: string[];
  gender?: string;
  productType?: string;
  material?: string;
  relatedProducts?: (AdminRelatedProductRef | string)[];
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminProductPayload {
  name: string;
  slug?: string;
  description: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number | null;
  sku: string;
  stock: number;
  images?: string[];
  category: string;
  brand?: string;
  tags?: string[];
  sizes?: string[];
  colors?: string[];
  gender?: string;
  productType?: string;
  material?: string;
  relatedProducts?: string[];
  isFeatured?: boolean;
  isActive?: boolean;
}

export interface AdminPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminProductsQuery {
  search?: string;
  category?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "name_asc" | "name_desc";
}

export interface AdminCustomer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCustomersQuery {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sort?: "newest" | "oldest" | "name_asc" | "name_desc";
}

export interface AdminOrdersQuery {
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
  page?: number;
  limit?: number;
}

export interface AdminDashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  deliveredSalesTotal: number | null;
  recentOrders: Order[];
}
