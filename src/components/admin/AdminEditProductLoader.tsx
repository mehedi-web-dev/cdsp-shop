"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAdminProductById } from "@/services/adminService";
import type { AdminProduct } from "@/types/admin";
import { AdminProductForm } from "./AdminProductForm";

export function AdminEditProductLoader({ productId }: { productId: string }) {
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getAdminProductById(productId)
      .then((found) => {
        if (!active) return;
        if (!found) {
          setErrorMessage("Product not found.");
        } else {
          setProduct(found);
        }
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load product."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
        <p className="mt-2 text-xs text-zinc-500">Loading product...</p>
      </div>
    );
  }

  if (errorMessage || !product) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900 dark:bg-rose-950/30">
        <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
        <p className="mt-3 text-sm font-semibold text-zinc-950 dark:text-white">
          {errorMessage ?? "Product not found."}
        </p>
        <Link
          href="/admin/products"
          className="mt-4 inline-flex h-9 items-center rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return <AdminProductForm initialProduct={product} />;
}
