import {
  Globe,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

const FOOTER_COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", href: "#new-arrivals" },
      { label: "Featured Products", href: "#featured" },
      { label: "Best Sellers", href: "#best-sellers" },
      { label: "Seasonal Deals", href: "#promo" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Audio & Tech", href: "#categories" },
      { label: "Workspace", href: "#categories" },
      { label: "Apparel", href: "#categories" },
      { label: "Home & Living", href: "#categories" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Shipping & Delivery", href: "#top" },
      { label: "Returns & Warranty", href: "#top" },
      { label: "Order Tracking", href: "#top" },
      { label: "Contact Us", href: "#newsletter" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Service highlights */}
        <div className="grid grid-cols-2 gap-6 border-b border-zinc-200 pb-10 lg:grid-cols-4 dark:border-zinc-800">
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                Fast Free Shipping
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Complimentary on orders ৳2,000+
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                30-Day Returns
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Hassle-free exchanges
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                2-Year Warranty
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Guaranteed build quality
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Globe className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                Carbon Neutral
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                100% offset deliveries
              </p>
            </div>
          </div>
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <a href="#top" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-sm font-bold text-white dark:bg-white dark:text-zinc-950">
                CD
              </span>
              <span className="text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                CDSP Shop
              </span>
            </a>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              Curated everyday essentials engineered for modern work, home, and
              life on the move.
            </p>
            <div className="space-y-2 pt-1 text-xs">
              <a
                href="https://wa.me/8801318352581"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-semibold text-emerald-600 transition-colors hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
              <div>
                <a
                  href="tel:+8801318352581"
                  className="inline-flex items-center gap-2 font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>+8801318352581</span>
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-950 dark:text-white">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-8 text-xs text-zinc-500 sm:flex-row dark:border-zinc-800 dark:text-zinc-400">
          <p>&copy; {new Date().getFullYear()} CDSP Shop. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#top" className="hover:text-zinc-950 dark:hover:text-white">
              Privacy Policy
            </a>
            <a href="#top" className="hover:text-zinc-950 dark:hover:text-white">
              Terms of Service
            </a>
            <a href="#top" className="hover:text-zinc-950 dark:hover:text-white">
              Accessibility
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
