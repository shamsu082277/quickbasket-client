import { GROCERY_IMAGES } from "@/data/images";
import type { Vendor } from "@/types";
import { ApiError } from "./api-client";
import { shopApi, type ApiShop } from "./quickbasket-api";

export interface VendorQueryParams {
  category?: string;
  zoneId?: string;
  featuredOnly?: boolean;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  categoryId?: string;
}

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export function mapShop(shop: ApiShop): Vendor {
  const addressParts = [shop.area, shop.city ?? shop.locality].filter(Boolean);
  const eta = shop.estimatedDeliveryMinutes;
  return {
    id: shop.id,
    slug: shop.id,
    name: shop.name,
    tagline: shop.description ?? `Neighborhood grocery shop in ${shop.locality}.`,
    category: "local-grocery",
    neighborhood: addressParts.join(", "),
    eligibleZoneIds: [],
    ...(shop.distanceKm !== undefined ? { distanceKm: shop.distanceKm } : {}),
    ...(eta !== undefined ? { etaMinutesMin: eta, etaMinutesMax: eta } : {}),
    ...(shop.eligible !== undefined ? { meetsDeliveryTarget: shop.eligible } : {}),
    openUntil: "",
    minimumOrderCents: Math.round((shop.minimumOrder ?? 0) * 100),
    status: shop.availability === "open" ? "open" : "closed",
    badges: [],
    specialtyHighlights: [],
    coverImageUrl: GROCERY_IMAGES.vegetables,
    accentTone: "emerald",
    isFeatured: false,
    isExpress: false,
  };
}

export async function getNearbyVendors(
  params: VendorQueryParams = {},
): Promise<Vendor[]> {
  if (params.latitude === undefined || params.longitude === undefined) return [];
  const result = await shopApi.nearby(
    params.latitude,
    params.longitude,
    params.radiusKm ?? 10,
    params.categoryId,
  );
  const shops = result.eligibleShops.length > 0 ? result.eligibleShops : result.alternatives;
  return shops.map(mapShop);
}

export async function getVendorBySlug(
  slug: string,
): Promise<Vendor | undefined> {
  if (!OBJECT_ID_PATTERN.test(slug)) return undefined;
  try {
    return mapShop(await shopApi.get(slug));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}

export async function getVendorById(
  id: string,
): Promise<Vendor | undefined> {
  return getVendorBySlug(id);
}
