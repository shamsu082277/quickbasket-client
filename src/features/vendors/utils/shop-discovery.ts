import type { SelectedDeliveryLocation, Vendor } from "@/types";

export const DEFAULT_DISCOVERY_RADIUS_KM = 10;
export const TARGET_DELIVERY_MINUTES = 10;

export interface NearbyShop {
  vendor: Vendor;
  meetsDeliveryTarget: boolean;
}

export function getNearbyShops(
  vendors: Vendor[],
  location: SelectedDeliveryLocation,
  radiusKm = DEFAULT_DISCOVERY_RADIUS_KM,
  targetMinutes = TARGET_DELIVERY_MINUTES,
): NearbyShop[] {
  if (!location.serviceable || !location.zone) {
    return [];
  }

  const zoneId = location.zone.id;

  return vendors
    .filter(
      (vendor) =>
        vendor.eligibleZoneIds?.includes(zoneId) === true &&
        (vendor.distanceKm ?? Number.POSITIVE_INFINITY) <= radiusKm,
    )
    .map((vendor) => ({
      vendor,
      meetsDeliveryTarget:
        vendor.status !== "closed" &&
        (vendor.etaMinutesMax ?? Number.POSITIVE_INFINITY) <= targetMinutes,
    }))
    .sort(
      (left, right) =>
        Number(right.meetsDeliveryTarget) - Number(left.meetsDeliveryTarget) ||
        (left.vendor.distanceKm ?? Number.POSITIVE_INFINITY) -
        (right.vendor.distanceKm ?? Number.POSITIVE_INFINITY),
    );
}
