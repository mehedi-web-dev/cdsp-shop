import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailsView } from "@/components/ProductDetailsView";
import { fetchStorefrontProductBySlug } from "@/services/catalogService";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchStorefrontProductBySlug(slug).catch(() => null);

  if (!product) {
    return { title: "Product Not Found — CDSP Shop" };
  }

  return {
    title: `${product.name} — CDSP Shop`,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchStorefrontProductBySlug(slug).catch(() => null);

  if (!product) {
    notFound();
  }

  return <ProductDetailsView product={product} />;
}
