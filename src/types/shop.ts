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
    | "Backpack";
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: "New" | "Best Seller" | "Sale" | "Limited";
  colors: string[];
  description: string;
  inStock: boolean;
  stock?: number;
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
