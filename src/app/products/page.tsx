import type { Metadata } from "next";
import { ProductCatalog } from "@/components/ProductCatalog";
import {
  fetchStorefrontCategories,
  fetchStorefrontProducts,
} from "@/services/catalogService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products — CDSP Shop",
  description:
    "Browse the full CDSP Shop collection across electronics, fashion, and home living.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const [products, categories] = await Promise.all([
    fetchStorefrontProducts({ limit: 100 }).catch(() => []),
    fetchStorefrontCategories().catch(() => []),
  ]);

  return (
    <ProductCatalog
      eyebrow="Full Collection"
      title="All Products"
      description="Explore thoughtfully designed everyday essentials across electronics, fashion, and home."
      products={products}
      categories={categories}
      showCategoryFilter={true}
      initialQuery={q ?? ""}
      itemsPerPage={12}
    />
  );
}
