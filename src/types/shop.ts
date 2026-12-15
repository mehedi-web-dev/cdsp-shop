export interface Category {
  id: string;
  name: string;
  slug: string;
  itemCount: number;
  tagline: string;
  accentClass: string;
  iconName:
    | "Headphones"
    | "Laptop"
    | "Shirt"
    | "Lamp"
    | "Watch"
    | "Backpack"
    | "Trophy";
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  categoryId?: string;
  categorySlug?: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: "New" | "Best Seller" | "Sale" | "Limited";
  colors: string[];
  sizes?: string[];
  brand?: string;
  tags?: string[];
  productType?: string;
  gender?: string;
  material?: string;
  description: string;
  inStock: boolean;
  isActive?: boolean;
  stock?: number;
  createdAt?: string;
  images?: string[];
  visualType:
    | "headphones"
    | "watch"
    | "lamp"
    | "backpack"
    | "keyboard"
    | "mug"
    | "sneakers"
    | "speaker"
    | "jacket"
    | "sunglasses"
    | "bottle"
    | "stand";
  section: "featured" | "new-arrivals" | "best-sellers";
}

export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export interface HeroSlide {
  id: string;
  badge: string;
  heading: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  align?: "left" | "center";
  overlayStrength?: "medium" | "strong";
}
