import { MOCK_VENDORS } from "@/data";
import type { Vendor } from "@/types";

export interface VendorQueryParams {
  category?: string;
  zoneId?: string;
  featuredOnly?: boolean;
}

/**
 * Fetches nearby neighborhood grocers. Currently backed by temporary mock data
 * until the backend API endpoints are connected.
 */
export async function getNearbyVendors(
  params: VendorQueryParams = {},
): Promise<Vendor[]> {
  return MOCK_VENDORS.filter((vendor) => {
    if (params.featuredOnly && !vendor.isFeatured) {
      return false;
    }
    if (params.category && vendor.category !== params.category) {
      return false;
    }
    if (params.zoneId && !vendor.eligibleZoneIds.includes(params.zoneId)) {
      return false;
    }
    return true;
  });
}

/**
 * Fetches a single vendor profile by URL slug.
 */
export async function getVendorBySlug(
  slug: string,
): Promise<Vendor | undefined> {
  return MOCK_VENDORS.find((vendor) => vendor.slug === slug);
}

export async function getVendorById(
  id: string,
): Promise<Vendor | undefined> {
  return MOCK_VENDORS.find((vendor) => vendor.id === id);
}
