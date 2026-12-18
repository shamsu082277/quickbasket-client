export type VendorCategory =
  | "organic-grocer"
  | "bakery"
  | "butcher-seafood"
  | "dairy-creamery"
  | "pantry-specialty"
  | "farmers-stand";

export type VendorStatus = "open" | "closing-soon" | "closed";

export interface Vendor {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: VendorCategory;
  neighborhood: string;
  distanceKm: number;
  etaMinutesMin: number;
  etaMinutesMax: number;
  rating: number;
  reviewCount: number;
  minimumOrderCents: number;
  deliveryFeeCents: number;
  freeDeliveryThresholdCents?: number;
  status: VendorStatus;
  isFeatured?: boolean;
  badges: string[];
  accentTone: "emerald" | "clementine" | "ochre" | "sage";
}
