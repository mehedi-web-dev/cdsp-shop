"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FormField } from "@/components/auth/FormField";
import { useAuth } from "@/context/AuthContext";
import { useShop } from "@/context/ShopContext";
import { AuthServiceError } from "@/services/authService";
import { createOrder } from "@/services/orderService";
import { formatCurrency } from "@/utils/currency";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CheckoutView() {
  const router = useRouter();
  const { user } = useAuth();
  const { cartItems, cartCount, subtotal, isCartLoading, refreshCart } =
    useShop();

  const [fullName, setFullName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Bangladesh");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = "Full name must be at least 2 characters.";
    }
    if (!phone.trim() || phone.trim().length < 5) {
      errors.phone = "Phone number must be at least 5 characters.";
    }
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!address.trim() || address.trim().length < 5) {
      errors.address = "Street address must be at least 5 characters.";
    }
    if (!city.trim() || city.trim().length < 2) {
      errors.city = "City must be at least 2 characters.";
    }
    if (!postalCode.trim() || postalCode.trim().length < 2) {
      errors.postalCode = "Postal code must be at least 2 characters.";
    }
    if (!country.trim() || country.trim().length < 2) {
      errors.country = "Country must be at least 2 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting || cartItems.length === 0) {
      return;
    }

    setFormError(null);
    if (!validate()) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const order = await createOrder({
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
        },
        paymentMethod: "COD",
      });

      await refreshCart();
      router.push(`/account/orders/${order._id}?placed=1`);
    } catch (error) {
      if (error instanceof AuthServiceError) {
        if (error.fieldErrors) {
          const mapped: Record<string, string> = {};
          for (const [key, value] of Object.entries(error.fieldErrors)) {
            const normalizedKey = key.replace(/^shippingAddress\./, "");
            mapped[normalizedKey] = value;
          }
          setFieldErrors(mapped);
        }
        setFormError(error.message);
      } else {
        setFormError("Unable to place your order. Please try again.");
      }
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError?: string) =>
    `h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 ${
      hasError
        ? "border-rose-500 focus:border-rose-600 focus:ring-rose-500/15"
        : "border-zinc-300 focus:border-zinc-950 focus:ring-zinc-950/10 dark:border-zinc-700 dark:focus:border-white dark:focus:ring-white/15"
    }`;

  if (isCartLoading && cartItems.length === 0) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <Loader2
          className="h-7 w-7 animate-spin text-zinc-500"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Preparing your checkout...
        </p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-stone-50/60 p-8 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            Your cart is empty
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            Add at least one item to your cart before proceeding to checkout.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <span>Browse Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/cart"
              className="inline-flex h-11 items-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Return to Cart
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            Secure Checkout
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Shipping &amp; Cash on Delivery
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Review your items and confirm your delivery details.
          </p>
        </div>

        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Cart</span>
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Shipping Form + Payment Method */}
        <div className="space-y-6 lg:col-span-7">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </div>
          )}

          <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-950 dark:text-white">
              <Truck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <span>Shipping Information</span>
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormField
                  id="checkout-fullname"
                  label="Full name"
                  error={fieldErrors.fullName}
                  required
                >
                  <input
                    id="checkout-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError("fullName");
                    }}
                    placeholder="Alex Rahman"
                    className={inputClass(fieldErrors.fullName)}
                  />
                </FormField>
              </div>

              <FormField
                id="checkout-phone"
                label="Phone number"
                error={fieldErrors.phone}
                required
              >
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError("phone");
                  }}
                  placeholder="+8801712345678"
                  className={inputClass(fieldErrors.phone)}
                />
              </FormField>

              <FormField
                id="checkout-email"
                label="Email address"
                error={fieldErrors.email}
                required
              >
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  placeholder="you@example.com"
                  className={inputClass(fieldErrors.email)}
                />
              </FormField>

              <div className="sm:col-span-2">
                <FormField
                  id="checkout-address"
                  label="Street address"
                  error={fieldErrors.address}
                  required
                >
                  <input
                    id="checkout-address"
                    type="text"
                    autoComplete="street-address"
                    value={address}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      clearFieldError("address");
                    }}
                    placeholder="House 14, Road 6, Dhanmondi"
                    className={inputClass(fieldErrors.address)}
                  />
                </FormField>
              </div>

              <FormField
                id="checkout-city"
                label="City"
                error={fieldErrors.city}
                required
              >
                <input
                  id="checkout-city"
                  type="text"
                  autoComplete="address-level2"
                  value={city}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setCity(e.target.value);
                    clearFieldError("city");
                  }}
                  placeholder="Dhaka"
                  className={inputClass(fieldErrors.city)}
                />
              </FormField>

              <FormField
                id="checkout-postal"
                label="Postal code"
                error={fieldErrors.postalCode}
                required
              >
                <input
                  id="checkout-postal"
                  type="text"
                  autoComplete="postal-code"
                  value={postalCode}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setPostalCode(e.target.value);
                    clearFieldError("postalCode");
                  }}
                  placeholder="1205"
                  className={inputClass(fieldErrors.postalCode)}
                />
              </FormField>

              <div className="sm:col-span-2">
                <FormField
                  id="checkout-country"
                  label="Country"
                  error={fieldErrors.country}
                  required
                >
                  <input
                    id="checkout-country"
                    type="text"
                    autoComplete="country-name"
                    value={country}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      clearFieldError("country");
                    }}
                    className={inputClass(fieldErrors.country)}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Payment Method: COD Only */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-950 dark:text-white">
              <Banknote
                className="h-5 w-5 text-emerald-600"
                aria-hidden="true"
              />
              <span>Payment Method</span>
            </h2>

            <div className="mt-4 flex items-start justify-between gap-4 rounded-2xl border-2 border-emerald-600 bg-emerald-50/60 p-4 dark:border-emerald-500 dark:bg-emerald-950/30">
              <div>
                <p className="text-sm font-bold text-zinc-950 dark:text-white">
                  Cash on Delivery (COD)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Pay in cash when your order is delivered to your shipping
                  address. Online payments are not required.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                Selected
              </span>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="h-fit rounded-3xl border border-zinc-200 bg-stone-50/70 p-6 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
            Order Summary ({cartCount} {cartCount === 1 ? "item" : "items"})
          </h2>

          <ul className="mt-5 divide-y divide-zinc-200 dark:divide-zinc-800">
            {cartItems.map((item) => (
              <li
                key={`${item.product._id}::${item.selectedSize ?? ""}::${item.selectedColor ?? ""}`}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800">
                    {item.product.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package
                        className="h-5 w-5 text-zinc-400"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-zinc-950 dark:text-white">
                      {item.product.name}
                    </p>
                    {(item.selectedSize || item.selectedColor) && (
                      <p className="mt-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                        {[
                          item.selectedSize ? `Size: ${item.selectedSize}` : null,
                          item.selectedColor
                            ? `Color: ${item.selectedColor}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Qty: {item.quantity} × {formatCurrency(item.product.price)}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-zinc-950 dark:text-white">
                  {formatCurrency(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2.5 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">Subtotal</dt>
              <dd className="font-semibold text-zinc-950 dark:text-white">
                {formatCurrency(subtotal)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">
                Shipping &amp; Final Total
              </dt>
              <dd className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Calculated by server
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={isSubmitting || cartItems.length === 0}
            className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Placing Order...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Place COD Order</span>
              </>
            )}
          </button>

          <p className="mt-3 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
            Final prices, stock availability, and shipping cost are verified by
            the CDSP Shop backend.
          </p>
        </aside>
      </form>
    </section>
  );
}
