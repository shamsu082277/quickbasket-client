export interface CartItem {
  productId: string;
  vendorId: string;
  vendorName?: string;
  name: string;
  unitLabel: string;
  unitPriceCents: number;
  regularUnitPriceCents?: number;
  discountCents?: number;
  quantity: number;
  stockCount?: number;
  available?: boolean;
  imageUrl?: string;
}

export interface VendorCartGroup {
  vendorId: string;
  vendorName: string;
  items: CartItem[];
  subtotalCents: number;
  deliveryFeeCents: number;
}

export interface CartSummary {
  totalItems: number;
  subtotalCents: number;
  deliveryTotalCents: number;
  grandTotalCents: number;
  vendorGroups: VendorCartGroup[];
}
