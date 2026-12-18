import { MOCK_DELIVERY_ZONES } from "@/data";
import type { DeliveryZone } from "@/types";

/**
 * Fetches supported hyperlocal delivery zones.
 */
export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  return MOCK_DELIVERY_ZONES;
}
