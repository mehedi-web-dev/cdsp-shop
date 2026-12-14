export type SalesPeriod = "daily" | "weekly" | "monthly";

export interface AnalyticsDateRange {
  startDate?: string;
  endDate?: string;
}

export interface AnalyticsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AnalyticsOverview {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  collectedRevenue: number;
  paidDeliveredOrders: number;
  newCustomers: number;
  lowStockProducts: number;
  lowStockThreshold: number;
}

export interface SalesSeriesPoint {
  period: string;
  revenue: number;
  ordersCount: number;
}

export interface SalesAnalyticsData {
  period: SalesPeriod;
  series: SalesSeriesPoint[];
  summary: {
    totalRevenue: number;
    totalOrders: number;
  };
}

export interface TopProductItem {
  productId: string;
  name: string;
  slug?: string;
  sku?: string;
  image?: string;
  currentStock?: number;
  unitsSold: number;
  revenue: number;
  ordersCount: number;
}

export interface TopCategoryItem {
  categoryId: string;
  name: string;
  slug: string;
  unitsSold: number;
  revenue: number;
}

export interface LowStockProductItem {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  stock: number;
  price: number;
  isActive: boolean;
  category?: { _id: string; name: string; slug: string } | string;
  images?: string[];
}
