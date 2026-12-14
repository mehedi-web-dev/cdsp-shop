"use client";

import { Check, Heart, ShoppingBag, Star } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types/shop";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

function ProductVisual({
  type,
  accentColor,
}: {
  type: Product["visualType"];
  accentColor: string;
}) {
  return (
    <svg
      viewBox="0 0 160 120"
      aria-hidden="true"
      className="h-36 w-44 transition-transform duration-300 group-hover:scale-105"
    >
      <circle cx="80" cy="60" r="46" fill={accentColor} fillOpacity="0.1" />
      {type === "headphones" && (
        <g>
          <path
            d="M46 68v-8a34 34 0 0 1 68 0v8"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="38" y="62" width="16" height="30" rx="8" fill={accentColor} />
          <rect x="106" y="62" width="16" height="30" rx="8" fill={accentColor} />
        </g>
      )}
      {type === "watch" && (
        <g>
          <rect x="68" y="16" width="24" height="22" rx="4" fill="currentColor" fillOpacity="0.25" />
          <rect x="68" y="82" width="24" height="22" rx="4" fill="currentColor" fillOpacity="0.25" />
          <circle cx="80" cy="60" r="26" fill={accentColor} stroke="currentColor" strokeWidth="3" />
          <path d="M80 46v14l10 6" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {type === "lamp" && (
        <g>
          <path d="M56 36h48l10 26H46z" fill={accentColor} />
          <path d="M80 62v34" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <rect x="58" y="96" width="44" height="8" rx="4" fill="currentColor" />
        </g>
      )}
      {type === "backpack" && (
        <g>
          <path d="M64 28a16 16 0 0 1 32 0" fill="none" stroke="currentColor" strokeWidth="4" />
          <rect x="48" y="30" width="64" height="68" rx="16" fill={accentColor} />
          <rect x="58" y="60" width="44" height="26" rx="8" fill="#ffffff" fillOpacity="0.2" />
        </g>
      )}
      {type === "keyboard" && (
        <g>
          <rect x="26" y="42" width="108" height="40" rx="8" fill={accentColor} />
          <rect x="34" y="50" width="14" height="8" rx="2" fill="#ffffff" fillOpacity="0.8" />
          <rect x="52" y="50" width="14" height="8" rx="2" fill="#ffffff" fillOpacity="0.8" />
          <rect x="70" y="50" width="14" height="8" rx="2" fill="#ffffff" fillOpacity="0.8" />
          <rect x="88" y="50" width="14" height="8" rx="2" fill="#ffffff" fillOpacity="0.8" />
          <rect x="106" y="50" width="20" height="8" rx="2" fill="#ffffff" fillOpacity="0.8" />
          <rect x="48" y="64" width="64" height="8" rx="2" fill="#ffffff" fillOpacity="0.85" />
        </g>
      )}
      {type === "mug" && (
        <g>
          <path d="M54 38h44v42a14 14 0 0 1-14 14H68a14 14 0 0 1-14-14z" fill={accentColor} />
          <path d="M98 48h10a10 10 0 0 1 0 20H98" fill="none" stroke="currentColor" strokeWidth="5" />
          <rect x="46" y="96" width="60" height="6" rx="3" fill="currentColor" fillOpacity="0.25" />
        </g>
      )}
      {type === "sneakers" && (
        <g>
          <path d="M36 74c8-18 22-28 38-28l18 16 26 4c8 2 10 12 4 16H36z" fill={accentColor} />
          <rect x="34" y="80" width="92" height="10" rx="5" fill="currentColor" />
        </g>
      )}
      {type === "speaker" && (
        <g>
          <rect x="54" y="24" width="52" height="72" rx="22" fill={accentColor} />
          <circle cx="80" cy="48" r="10" fill="#ffffff" fillOpacity="0.25" />
          <circle cx="80" cy="74" r="14" fill="#ffffff" fillOpacity="0.25" />
        </g>
      )}
      {type === "jacket" && (
        <g>
          <path d="M56 26h48l18 24-12 10-10-12v48H60V48L50 60 38 50z" fill={accentColor} />
          <path d="M80 26v70" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="2" />
        </g>
      )}
      {type === "sunglasses" && (
        <g>
          <rect x="30" y="46" width="42" height="28" rx="10" fill={accentColor} />
          <rect x="88" y="46" width="42" height="28" rx="10" fill={accentColor} />
          <path d="M72 56h16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {type === "bottle" && (
        <g>
          <rect x="70" y="18" width="20" height="12" rx="3" fill="currentColor" />
          <rect x="60" y="30" width="40" height="70" rx="12" fill={accentColor} />
          <rect x="60" y="54" width="40" height="12" fill="#ffffff" fillOpacity="0.18" />
        </g>
      )}
      {type === "stand" && (
        <g>
          <path d="M40 40l52 20-8 26H38z" fill={accentColor} fillOpacity="0.25" />
          <path d="M42 42l54 20M78 60l18 32H54" fill="none" stroke={accentColor} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product.id);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const badgeStyles: Record<NonNullable<Product["badge"]>, string> = {
    New: "bg-emerald-600 text-white",
    "Best Seller": "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950",
    Sale: "bg-rose-600 text-white",
    Limited: "bg-amber-600 text-white",
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700">
      {/* Studio visual container */}
      <div className="relative flex h-56 items-center justify-center bg-gradient-to-br from-stone-100 to-zinc-100 p-6 text-zinc-800 dark:from-zinc-900 dark:to-zinc-800/80 dark:text-zinc-200">
        {product.badge && (
          <span
            className={`absolute left-3.5 top-3.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${badgeStyles[product.badge]}`}
          >
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-zinc-600 shadow-xs backdrop-blur-sm transition-all hover:scale-105 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-950/80 dark:text-zinc-300 dark:hover:text-rose-400"
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? "fill-rose-600 text-rose-600" : ""}`}
          />
        </button>

        <ProductVisual type={product.visualType} accentColor={selectedColor} />
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{product.category}</span>
            <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              {product.rating.toFixed(1)}
              <span className="text-zinc-400">({product.reviewCount})</span>
            </span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold text-zinc-950 dark:text-white">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {product.description}
          </p>
        </div>

        <div className="mt-4 space-y-3.5 pt-2">
          {/* Swatches + Price */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5" role="group" aria-label="Color options">
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Select color ${color}`}
                  aria-pressed={selectedColor === color}
                  style={{ backgroundColor: color }}
                  className={`h-4 w-4 rounded-full border border-black/15 transition-transform ${
                    selectedColor === color
                      ? "scale-110 ring-2 ring-zinc-950 ring-offset-2 dark:ring-white dark:ring-offset-zinc-900"
                      : "hover:scale-105"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-zinc-950 dark:text-white">
                ${product.price}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-zinc-400 line-through">
                  ${product.originalPrice}
                </span>
              )}
            </div>
          </div>

          {/* Add to cart */}
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
              justAdded
                ? "bg-emerald-600 text-white"
                : "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added to Cart</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
