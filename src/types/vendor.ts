export type VendorCategory =
  | "local-grocery"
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
  eligibleZoneIds?: string[];
  distanceKm?: number;
  etaMinutesMin?: number;
  etaMinutesMax?: number;
  meetsDeliveryTarget?: boolean;
  openUntil?: string;
  rating?: number;
  reviewCount?: number;
  minimumOrderCents: number;
  deliveryFeeCents?: number;
  freeDeliveryThresholdCents?: number;
  status: VendorStatus;
  isFeatured?: boolean;
  isExpress?: boolean;
  badges: string[];
  specialtyHighlights: string[];
  coverImageUrl: string;
  accentTone: "emerald" | "clementine" | "ochre" | "sage";
}
