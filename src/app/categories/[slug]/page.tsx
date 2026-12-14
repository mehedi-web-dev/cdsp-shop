import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCatalog } from "@/components/ProductCatalog";
import {
  fetchStorefrontCategoryBySlug,
  fetchStorefrontProducts,
} from "@/services/catalogService";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await fetchStorefrontCategoryBySlug(slug).catch(() => null);

  if (!category) {
    return { title: "Category Not Found — CDSP Shop" };
  }

  return {
    title: `${category.name} — CDSP Shop`,
    description: `${category.tagline}. Shop curated ${category.name.toLowerCase()} essentials at CDSP Shop.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, categoryProducts] = await Promise.all([
    fetchStorefrontCategoryBySlug(slug).catch(() => null),
    fetchStorefrontProducts({ category: slug, limit: 100 }).catch(() => []),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <ProductCatalog
      eyebrow="Department"
      title={category.name}
      description={`${category.tagline}. Explore ${categoryProducts.length} curated items in ${category.name}.`}
      products={categoryProducts}
      showCategoryFilter={false}
      itemsPerPage={8}
    />
  );
}
