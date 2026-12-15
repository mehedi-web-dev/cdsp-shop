import { getApiBaseUrl } from "@/lib/apiConfig";
import type { Category, Product } from "@/types/shop";

interface ApiCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

interface ApiProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  images?: string[];
  category?: ApiCategory | string;
  brand?: string;
  tags?: string[];
  sizes?: string[];
  colors?: string[];
  gender?: string;
  productType?: string;
  material?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  createdAt?: string;
}

function inferVisualType(categoryName: string, slug: string): Product["visualType"] {
  const s = `${categoryName} ${slug}`.toLowerCase();
  if (s.includes("headphone") || s.includes("audio")) return "headphones";
  if (s.includes("watch")) return "watch";
  if (s.includes("lamp") || s.includes("light")) return "lamp";
  if (s.includes("backpack") || s.includes("bag") || s.includes("carry"))
    return "backpack";
  if (s.includes("coffee") || s.includes("mug") || s.includes("ceramic"))
    return "mug";
  if (s.includes("shirt") || s.includes("fashion") || s.includes("apparel"))
    return "jacket";
  return "speaker";
}

function inferIconName(slug: string): Category["iconName"] {
  const s = slug.toLowerCase();
  if (s.includes("sport") || s.includes("fitness") || s.includes("football"))
    return "Trophy";
  if (s.includes("elec") || s.includes("audio")) return "Headphones";
  if (s.includes("fash") || s.includes("apparel")) return "Shirt";
  if (s.includes("home") || s.includes("living")) return "Lamp";
  if (s.includes("watch")) return "Watch";
  if (s.includes("work")) return "Laptop";
  return "Backpack";
}

const ACCENT_CLASSES = [
  "from-indigo-500/15 to-sky-500/10 text-indigo-700 dark:text-indigo-300",
  "from-amber-500/15 to-orange-500/10 text-amber-700 dark:text-amber-300",
  "from-rose-500/15 to-pink-500/10 text-rose-700 dark:text-rose-300",
  "from-emerald-500/15 to-teal-500/10 text-emerald-700 dark:text-emerald-300",
];

export function mapApiProduct(p: ApiProduct): Product {
  const categoryObj =
    typeof p.category === "object" && p.category ? p.category : null;
  const categoryName = categoryObj ? categoryObj.name : "General";
  const categoryId = categoryObj
    ? categoryObj._id
    : typeof p.category === "string"
      ? p.category
      : undefined;
  const categorySlug = categoryObj ? categoryObj.slug : undefined;
  const hasDiscount =
    p.compareAtPrice != null && p.compareAtPrice > p.price;

  return {
    id: p._id,
    name: p.name,
    slug: p.slug,
    category: categoryName,
    categoryId,
    categorySlug,
    price: p.price,
    originalPrice:
      p.compareAtPrice != null && p.compareAtPrice > p.price
        ? p.compareAtPrice
        : undefined,
    rating: 4.8,
    reviewCount: 24,
    badge: hasDiscount ? "Sale" : p.isFeatured ? "Best Seller" : "New",
    colors: p.colors ?? [],
    sizes: p.sizes ?? [],
    brand: p.brand || "",
    tags: p.tags ?? [],
    productType: p.productType || "",
    gender: p.gender || "",
    material: p.material || "",
    description: p.shortDescription || p.description,
    inStock: Boolean(p.isActive ?? true) && p.stock > 0,
    isActive: p.isActive ?? true,
    stock: p.stock,
    createdAt: p.createdAt,
    images: p.images ?? [],
    visualType: inferVisualType(categoryName, p.slug),
    section: p.isFeatured ? "featured" : "new-arrivals",
  };
}

export function mapApiCategory(c: ApiCategory, index = 0): Category {
  return {
    id: c._id,
    name: c.name,
    slug: c.slug,
    itemCount: 0,
    tagline: c.description || `Explore ${c.name}`,
    accentClass: ACCENT_CLASSES[index % ACCENT_CLASSES.length],
    iconName: inferIconName(c.slug),
  };
}

export async function fetchStorefrontProducts(params?: {
  search?: string;
  category?: string;
  limit?: number;
}): Promise<Product[]> {
  const sp = new URLSearchParams();
  if (params?.search) sp.set("search", params.search);
  if (params?.category) sp.set("category", params.category);
  sp.set("limit", String(params?.limit ?? 50));

  const res = await fetch(`${getApiBaseUrl()}/products?${sp.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Unable to load products.");
  }
  const json = (await res.json()) as {
    data?: { products?: ApiProduct[] };
  };
  return (json.data?.products ?? []).map(mapApiProduct);
}

export async function fetchStorefrontProductBySlug(
  slug: string
): Promise<Product | null> {
  const res = await fetch(
    `${getApiBaseUrl()}/products/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error("Unable to load product.");
  }
  const json = (await res.json()) as {
    data?: { product?: ApiProduct };
  };
  return json.data?.product ? mapApiProduct(json.data.product) : null;
}

export async function getRelatedProducts(
  productId: string,
  limit = 8
): Promise<Product[]> {
  const safeLimit = Math.min(20, Math.max(1, Math.trunc(limit)));
  const res = await fetch(
    `${getApiBaseUrl()}/products/${encodeURIComponent(productId)}/related?limit=${safeLimit}`,
    { cache: "no-store" }
  );

  if (res.status === 404) {
    return [];
  }
  if (!res.ok) {
    throw new Error("Unable to load related products.");
  }

  const json = (await res.json()) as {
    data?: { products?: ApiProduct[] };
  };

  const seen = new Set<string>([productId]);
  const mapped: Product[] = [];
  for (const item of json.data?.products ?? []) {
    if (!item?._id || seen.has(item._id)) continue;
    seen.add(item._id);
    mapped.push(mapApiProduct(item));
  }
  return mapped;
}

export async function fetchStorefrontCategories(): Promise<Category[]> {
  const res = await fetch(`${getApiBaseUrl()}/categories`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Unable to load categories.");
  }
  const json = (await res.json()) as {
    data?: { categories?: ApiCategory[] };
  };
  return (json.data?.categories ?? []).map((c, idx) => mapApiCategory(c, idx));
}

export async function fetchStorefrontCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const res = await fetch(
    `${getApiBaseUrl()}/categories/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error("Unable to load category.");
  }
  const json = (await res.json()) as {
    data?: { category?: ApiCategory };
  };
  return json.data?.category ? mapApiCategory(json.data.category) : null;
}
