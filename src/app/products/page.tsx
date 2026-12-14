import type { Metadata } from "next";
import { ProductCatalog } from "@/components/ProductCatalog";
import { PRODUCTS } from "@/data/shop";

export const metadata: Metadata = {
  title: "All Products — CDSP Shop",
  description:
    "Browse the full CDSP Shop collection across audio, workspace, apparel, home, watches, and carry.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <ProductCatalog
      eyebrow="Full Collection"
      title="All Products"
      description="Explore thoughtfully designed everyday essentials across audio, workspace, apparel, and home."
      products={PRODUCTS}
      showCategoryFilter={true}
      initialQuery={q ?? ""}
      itemsPerPage={8}
    />
  );
}
