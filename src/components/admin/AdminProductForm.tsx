"use client";

import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Package,
  Plus,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FormField } from "@/components/auth/FormField";
import {
  createAdminProduct,
  listAdminCategories,
  listAdminProducts,
  updateAdminProduct,
} from "@/services/adminService";
import { AuthServiceError } from "@/services/authService";
import type {
  AdminCategory,
  AdminProduct,
  AdminProductPayload,
  AdminRelatedProductRef,
} from "@/types/admin";
import { formatCurrency } from "@/utils/currency";
import { SPORTS_PRODUCT_TYPES } from "@/data/shop";
import { ImageUpload } from "./ImageUpload";

function normalizeInitialRelatedProducts(
  initialProduct?: AdminProduct
): AdminRelatedProductRef[] {
  const raw = initialProduct?.relatedProducts ?? [];
  const seen = new Set<string>();
  const normalized: AdminRelatedProductRef[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry === "string") continue;
    if (!entry._id || entry._id === initialProduct?._id || seen.has(entry._id)) {
      continue;
    }
    seen.add(entry._id);
    normalized.push(entry);
  }
  return normalized;
}

interface AdminProductFormProps {
  initialProduct?: AdminProduct;
}

export function AdminProductForm({ initialProduct }: AdminProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [category, setCategory] = useState(
    typeof initialProduct?.category === "object"
      ? initialProduct.category._id
      : (initialProduct?.category ?? "")
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialProduct?.compareAtPrice != null
      ? String(initialProduct.compareAtPrice)
      : ""
  );
  const [stock, setStock] = useState(
    initialProduct ? String(initialProduct.stock) : "0"
  );
  const [brand, setBrand] = useState(initialProduct?.brand ?? "");
  const [productType, setProductType] = useState(
    initialProduct?.productType ?? ""
  );
  const [gender, setGender] = useState(initialProduct?.gender ?? "");
  const [material, setMaterial] = useState(initialProduct?.material ?? "");
  const [sizesText, setSizesText] = useState(
    initialProduct?.sizes?.join(", ") ?? ""
  );
  const [colorsText, setColorsText] = useState(
    initialProduct?.colors?.join(", ") ?? ""
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [tagsText, setTagsText] = useState(
    initialProduct?.tags?.join(", ") ?? ""
  );
  const [images, setImages] = useState<string[]>(initialProduct?.images ?? []);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [selectedRelatedProducts, setSelectedRelatedProducts] = useState<
    AdminRelatedProductRef[]
  >(() => normalizeInitialRelatedProducts(initialProduct));
  const [relatedSearch, setRelatedSearch] = useState("");
  const [relatedCandidates, setRelatedCandidates] = useState<AdminProduct[]>([]);
  const [isSearchingRelated, setIsSearchingRelated] = useState(false);
  const [relatedSearchError, setRelatedSearchError] = useState<string | null>(
    null
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.isFeatured ?? false
  );
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    let active = true;
    listAdminCategories()
      .then((cats) => {
        if (!active) return;
        setCategories(cats);
        setCategory((prev) => (!prev && cats.length > 0 ? cats[0]._id : prev));
      })
      .catch(() => {
        // Error surfaced if form submits without category
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setIsSearchingRelated(true);
      setRelatedSearchError(null);
      listAdminProducts({
        search: relatedSearch.trim() || undefined,
        isActive: true,
        limit: 12,
        page: 1,
      })
        .then((res) => {
          if (!active) return;
          setRelatedCandidates(res.products);
        })
        .catch((error) => {
          if (!active) return;
          setRelatedSearchError(
            error instanceof Error
              ? error.message
              : "Unable to search products."
          );
        })
        .finally(() => {
          if (active) setIsSearchingRelated(false);
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [relatedSearch]);

  const handleAddRelatedProduct = (candidate: AdminProduct) => {
    if (candidate._id === initialProduct?._id) return;
    if (selectedRelatedProducts.some((item) => item._id === candidate._id)) {
      return;
    }
    if (selectedRelatedProducts.length >= 20) {
      setFieldErrors((prev) => ({
        ...prev,
        relatedProducts: "At most 20 related products can be selected.",
      }));
      return;
    }
    setFieldErrors((prev) => ({ ...prev, relatedProducts: "" }));
    setSelectedRelatedProducts((prev) => [
      ...prev,
      {
        _id: candidate._id,
        name: candidate.name,
        slug: candidate.slug,
        sku: candidate.sku,
        price: candidate.price,
        images: candidate.images,
        isActive: candidate.isActive,
      },
    ]);
  };

  const handleRemoveRelatedProduct = (id: string) => {
    setFieldErrors((prev) => ({ ...prev, relatedProducts: "" }));
    setSelectedRelatedProducts((prev) =>
      prev.filter((item) => item._id !== id)
    );
  };

  const handleAddImage = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      setFieldErrors((prev) => ({
        ...prev,
        images: "Please enter a valid image URL (https://...).",
      }));
      return;
    }
    setFieldErrors((prev) => ({ ...prev, images: "" }));
    setImages((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setImageUrlInput("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    setFormError(null);
    setFieldErrors({});

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    const parsedCompare =
      compareAtPrice.trim() !== "" ? Number(compareAtPrice) : null;

    const errors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      errors.name = "Product name must be at least 2 characters.";
    }
    if (!sku.trim() || sku.trim().length < 2) {
      errors.sku = "SKU must be at least 2 characters.";
    }
    if (!category) {
      errors.category = "Please select a category.";
    }
    if (!description.trim()) {
      errors.description = "Product description is required.";
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      errors.price = "Price must be a non-negative number.";
    }
    if (
      !Number.isInteger(parsedStock) ||
      Number.isNaN(parsedStock) ||
      parsedStock < 0
    ) {
      errors.stock = "Stock must be a non-negative integer.";
    }
    if (
      parsedCompare !== null &&
      (Number.isNaN(parsedCompare) || parsedCompare < parsedPrice)
    ) {
      errors.compareAtPrice =
        "Compare-at price must be greater than or equal to price.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const sizes = sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = colorsText
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const payload: AdminProductPayload = {
      name: name.trim(),
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      description: description.trim(),
      ...(shortDescription.trim()
        ? { shortDescription: shortDescription.trim() }
        : {}),
      price: parsedPrice,
      compareAtPrice: parsedCompare,
      sku: sku.trim(),
      stock: parsedStock,
      images,
      category,
      ...(brand.trim() || isEditing ? { brand: brand.trim() } : {}),
      ...(productType.trim() || isEditing
        ? { productType: productType.trim() }
        : {}),
      ...(gender || isEditing ? { gender } : {}),
      ...(material.trim() || isEditing ? { material: material.trim() } : {}),
      tags,
      sizes,
      colors,
      relatedProducts: selectedRelatedProducts.map((item) => item._id),
      isFeatured,
      isActive,
    };

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      if (isEditing && initialProduct) {
        await updateAdminProduct(initialProduct._id, payload);
      } else {
        await createAdminProduct(payload);
      }
      router.push("/admin/products");
    } catch (error) {
      if (error instanceof AuthServiceError) {
        if (error.fieldErrors) setFieldErrors(error.fieldErrors);
        setFormError(error.message);
      } else {
        setFormError("Unable to save product. Please try again.");
      }
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputClass = (err?: string) =>
    `h-10 w-full rounded-xl border bg-white px-3 text-sm text-zinc-950 focus:outline-none focus:ring-2 dark:bg-zinc-950 dark:text-white ${
      err
        ? "border-rose-500 focus:ring-rose-500/15"
        : "border-zinc-300 focus:border-zinc-950 focus:ring-zinc-950/10 dark:border-zinc-700 dark:focus:border-white"
    }`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Products</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-zinc-950 dark:text-white">
            {isEditing ? `Edit ${initialProduct?.name}` : "Create Product"}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="prod-name"
            label="Product name"
            error={fieldErrors.name}
            required
          >
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass(fieldErrors.name)}
            />
          </FormField>

          <FormField
            id="prod-slug"
            label="Slug (optional)"
            error={fieldErrors.slug}
            hint="Auto-generated from name if left blank."
          >
            <input
              id="prod-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className={inputClass(fieldErrors.slug)}
            />
          </FormField>

          <FormField id="prod-sku" label="SKU" error={fieldErrors.sku} required>
            <input
              id="prod-sku"
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className={inputClass(fieldErrors.sku)}
            />
          </FormField>

          <FormField
            id="prod-category"
            label="Category"
            error={fieldErrors.category}
            required
          >
            <select
              id="prod-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass(fieldErrors.category)}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="prod-price"
            label="Price"
            error={fieldErrors.price}
            required
          >
            <input
              id="prod-price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={inputClass(fieldErrors.price)}
            />
          </FormField>

          <FormField
            id="prod-compare"
            label="Compare-at price"
            error={fieldErrors.compareAtPrice}
          >
            <input
              id="prod-compare"
              type="number"
              step="0.01"
              min="0"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              className={inputClass(fieldErrors.compareAtPrice)}
            />
          </FormField>

          <FormField
            id="prod-stock"
            label="Stock quantity"
            error={fieldErrors.stock}
            required
          >
            <input
              id="prod-stock"
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={inputClass(fieldErrors.stock)}
            />
          </FormField>

          <FormField id="prod-brand" label="Brand" error={fieldErrors.brand}>
            <input
              id="prod-brand"
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className={inputClass(fieldErrors.brand)}
            />
          </FormField>
        </div>

        <FormField
          id="prod-short-desc"
          label="Short description"
          error={fieldErrors.shortDescription}
        >
          <input
            id="prod-short-desc"
            type="text"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className={inputClass(fieldErrors.shortDescription)}
          />
        </FormField>

        <FormField
          id="prod-desc"
          label="Description"
          error={fieldErrors.description}
          required
        >
          <textarea
            id="prod-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </FormField>

        <FormField
          id="prod-tags"
          label="Tags (comma-separated)"
          error={fieldErrors.tags}
        >
          <input
            id="prod-tags"
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="Football Boots, Football Jerseys, Shin Guards"
            className={inputClass(fieldErrors.tags)}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="prod-type"
            label="Product Type"
            error={fieldErrors.productType}
          >
            <input
              id="prod-type"
              type="text"
              list="sports-product-types"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              placeholder="e.g. Football Boots"
              className={inputClass(fieldErrors.productType)}
            />
            <datalist id="sports-product-types">
              {SPORTS_PRODUCT_TYPES.map((typeName) => (
                <option key={typeName} value={typeName} />
              ))}
            </datalist>
          </FormField>

          <FormField
            id="prod-gender"
            label="Gender"
            error={fieldErrors.gender}
          >
            <select
              id="prod-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className={inputClass(fieldErrors.gender)}
            >
              <option value="">Unspecified</option>
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="unisex">Unisex</option>
              <option value="youth">Youth</option>
            </select>
          </FormField>

          <FormField
            id="prod-sizes"
            label="Sizes (comma-separated)"
            error={fieldErrors.sizes}
          >
            <input
              id="prod-sizes"
              type="text"
              value={sizesText}
              onChange={(e) => setSizesText(e.target.value)}
              placeholder="S, M, L, XL or 40, 41, 42, 43"
              className={inputClass(fieldErrors.sizes)}
            />
          </FormField>

          <FormField
            id="prod-colors"
            label="Colors (comma-separated)"
            error={fieldErrors.colors}
          >
            <input
              id="prod-colors"
              type="text"
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              placeholder="Black, White, Emerald"
              className={inputClass(fieldErrors.colors)}
            />
          </FormField>
        </div>

        <FormField
          id="prod-material"
          label="Material"
          error={fieldErrors.material}
        >
          <input
            id="prod-material"
            type="text"
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            placeholder="e.g. Synthetic Leather, Polyester Mesh"
            className={inputClass(fieldErrors.material)}
          />
        </FormField>

        {/* Product Images: ImgBB Upload + URL Fallback */}
        <div className="space-y-4">
          <ImageUpload
            label="Upload product image"
            disabled={isSubmitting}
            onUploaded={(url) => {
              setFieldErrors((prev) => ({ ...prev, images: "" }));
              setImages((prev) => (prev.includes(url) ? prev : [...prev, url]));
            }}
          />

          <FormField
            id="prod-images"
            label="Or add image URL manually"
            error={fieldErrors.images}
            hint="Uploaded ImgBB URLs and manual URLs are saved in product images."
          >
            <div className="flex gap-2">
              <input
                id="prod-images"
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://example.com/product.jpg"
                className={inputClass(fieldErrors.images)}
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-zinc-300 bg-stone-50 px-4 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add URL</span>
              </button>
            </div>
          </FormField>

          {images.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {images.map((url) => (
                <div
                  key={url}
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-stone-50 p-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt="Product preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="truncate font-mono text-zinc-700 dark:text-zinc-300">
                      {url}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((item) => item !== url))
                    }
                    aria-label={`Remove image ${url}`}
                    className="shrink-0 rounded-lg p-1 text-zinc-400 hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Related Products (Manual Recommendations) */}
        <div className="space-y-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                Manual Related Products ({selectedRelatedProducts.length}/20)
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Selected active products appear first in &ldquo;You May Also
                Like&rdquo;, followed by automatic category/tag matches.
              </p>
            </div>
          </div>

          {fieldErrors.relatedProducts && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {fieldErrors.relatedProducts}
            </p>
          )}

          {selectedRelatedProducts.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {selectedRelatedProducts.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-2.5 text-xs dark:border-emerald-900/70 dark:bg-emerald-950/20"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                      {item.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-4 w-4 text-zinc-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-zinc-950 dark:text-white">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {item.sku ? `${item.sku} • ` : ""}
                        {item.price != null ? formatCurrency(item.price) : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveRelatedProduct(item._id)}
                    aria-label={`Remove related product ${item.name}`}
                    className="shrink-0 rounded-lg p-1 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={relatedSearch}
              onChange={(e) => setRelatedSearch(e.target.value)}
              placeholder="Search active products to add as recommendations..."
              aria-label="Search related products"
              className="h-10 w-full rounded-xl border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>

          {relatedSearchError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {relatedSearchError}
            </p>
          )}

          <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-2xl border border-zinc-200 bg-stone-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-950/60">
            {isSearchingRelated ? (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-zinc-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Searching active products...</span>
              </div>
            ) : (
              (() => {
                const selectedIds = new Set(
                  selectedRelatedProducts.map((p) => p._id)
                );
                const available = relatedCandidates.filter(
                  (c) =>
                    c.isActive &&
                    c._id !== initialProduct?._id &&
                    !selectedIds.has(c._id)
                );

                if (available.length === 0) {
                  return (
                    <p className="py-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
                      No matching active products available to add.
                    </p>
                  );
                }

                return available.map((candidate) => (
                  <div
                    key={candidate._id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2 text-xs shadow-2xs dark:bg-zinc-900"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800">
                        {candidate.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={candidate.images[0]}
                            alt={candidate.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-4 w-4 text-zinc-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-zinc-950 dark:text-white">
                          {candidate.name}
                        </p>
                        <p className="truncate text-[11px] text-zinc-500">
                          {candidate.sku} • {formatCurrency(candidate.price)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={selectedRelatedProducts.length >= 20}
                      onClick={() => handleAddRelatedProduct(candidate)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-zinc-300 bg-stone-50 px-3 font-semibold text-zinc-900 transition-colors hover:bg-zinc-950 hover:text-white disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-white dark:hover:text-zinc-950"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                ));
              })()
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            <span>Active (visible in store)</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            <span>Featured product</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center rounded-full border border-zinc-300 px-5 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-6 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950"
          >
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isEditing ? "Save Changes" : "Create Product"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
