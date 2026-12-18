import type { CartItem, CartSummary, Vendor, VendorCartGroup } from "@/types";

/**
 * Groups flat basket items by vendor and computes per-vendor and total pricing.
 */
export function buildCartSummary(
  items: CartItem[],
  vendors: Vendor[],
): CartSummary {
  const vendorLookup = new Map(vendors.map((vendor) => [vendor.id, vendor]));
  const grouped = new Map<string, CartItem[]>();

  for (const item of items) {
    if (item.quantity <= 0) continue;
    const existing = grouped.get(item.vendorId) ?? [];
    existing.push(item);
    grouped.set(item.vendorId, existing);
  }

  const vendorGroups: VendorCartGroup[] = [];
  let totalItems = 0;
  let subtotalCents = 0;
  let deliveryTotalCents = 0;

  for (const [vendorId, groupItems] of grouped.entries()) {
    const vendor = vendorLookup.get(vendorId);
    const groupSubtotal = groupItems.reduce(
      (sum, item) => sum + item.unitPriceCents * item.quantity,
      0,
    );
    const groupCount = groupItems.reduce((sum, item) => sum + item.quantity, 0);

    const qualifiesForFreeDelivery =
      vendor?.freeDeliveryThresholdCents !== undefined &&
      groupSubtotal >= vendor.freeDeliveryThresholdCents;
    const groupDeliveryFee = qualifiesForFreeDelivery
      ? 0
      : (vendor?.deliveryFeeCents ?? 0);

    vendorGroups.push({
      vendorId,
      vendorName: vendor?.name ?? "Neighborhood Vendor",
      items: groupItems,
      subtotalCents: groupSubtotal,
      deliveryFeeCents: groupDeliveryFee,
    });

    totalItems += groupCount;
    subtotalCents += groupSubtotal;
    deliveryTotalCents += groupDeliveryFee;
  }

  return {
    totalItems,
    subtotalCents,
    deliveryTotalCents,
    grandTotalCents: subtotalCents + deliveryTotalCents,
    vendorGroups,
  };
}
