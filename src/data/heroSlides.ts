import type { HeroSlide } from "@/types/shop";

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-electronics",
    badge: "CDSP Tech & Audio",
    heading: "Engineered sound & smart essentials.",
    description:
      "Explore wireless ANC headphones, AMOLED fitness wearables, and modern tech built for everyday performance.",
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&q=85",
    imageAlt: "Wireless studio headphones on a clean minimalist backdrop",
    ctaLabel: "Shop Electronics",
    ctaHref: "/categories/electronics",
    secondaryCtaLabel: "Browse All Products",
    secondaryCtaHref: "/products",
    align: "left",
    overlayStrength: "strong",
  },
  {
    id: "slide-home",
    badge: "Home & Living",
    heading: "Warm light & calm living spaces.",
    description:
      "Thoughtfully crafted LED desk lighting and hand-glazed ceramic essentials for your workspace and kitchen.",
    imageUrl:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=1600&q=85",
    imageAlt: "Minimalist desk lamp illuminating a modern workspace",
    ctaLabel: "Explore Home & Living",
    ctaHref: "/categories/home-living",
    secondaryCtaLabel: "View New Arrivals",
    secondaryCtaHref: "/#new-arrivals",
    align: "left",
    overlayStrength: "strong",
  },
  {
    id: "slide-fashion",
    badge: "Fashion & Carry",
    heading: "Tailored layers & weatherproof carry.",
    description:
      "Organic cotton essentials and water-repellent backpacks designed for effortless daily movement.",
    imageUrl:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1600&q=85",
    imageAlt: "Minimalist everyday carry backpack in natural light",
    ctaLabel: "Shop Fashion",
    ctaHref: "/categories/fashion-apparel",
    secondaryCtaLabel: "Featured Picks",
    secondaryCtaHref: "/#featured",
    align: "left",
    overlayStrength: "strong",
  },
  {
    id: "slide-cod",
    badge: "Cash on Delivery",
    heading: "Shop with confidence across Bangladesh.",
    description:
      "Pay in cash at your doorstep with transparent BDT pricing and complimentary shipping on orders over ৳2,000.",
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1600&q=85",
    imageAlt: "Minimalist smartwatch showcased on a clean studio surface",
    ctaLabel: "Start Shopping",
    ctaHref: "/products",
    secondaryCtaLabel: "My Account",
    secondaryCtaHref: "/account",
    align: "center",
    overlayStrength: "strong",
  },
];
