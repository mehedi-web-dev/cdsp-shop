import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCatalog } from "@/components/ProductCatalog";
import { CATEGORIES, PRODUCTS } from "@/data/shop";

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);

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
  const category = CATEGORIES.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const categoryProducts = PRODUCTS.filter(
    (product) => product.category === category.name
  );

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
