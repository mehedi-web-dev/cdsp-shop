"use client";

import { AlertCircle, ArrowLeft, Loader2, Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FormField } from "@/components/auth/FormField";
import {
  createAdminProduct,
  listAdminCategories,
  updateAdminProduct,
} from "@/services/adminService";
import { AuthServiceError } from "@/services/authService";
import type {
  AdminCategory,
  AdminProduct,
  AdminProductPayload,
} from "@/types/admin";
import { SPORTS_PRODUCT_TYPES } from "@/data/shop";
import { ImageUpload } from "./ImageUpload";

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
