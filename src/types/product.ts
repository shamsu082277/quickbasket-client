export type ProductTag =
  | "organic"
  | "local"
  | "harvest-deal"
  | "fresh-today"
  | "artisan";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  itemCount: number;
  imageUrl: string;
  iconName:
    | "leaf"
    | "croissant"
    | "milk"
    | "fish"
    | "jar"
    | "apple"
    | "coffee"
    | "salad";
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  vendorId: string;
  vendorName: string;
  categorySlug: string;
  unitLabel: string;
  priceCents: number;
  compareAtPriceCents?: number;
  inStock: boolean;
  stockCount?: number;
  isFeatured?: boolean;
  imageUrl: string;
  tags: ProductTag[];
  originNote?: string;
}
