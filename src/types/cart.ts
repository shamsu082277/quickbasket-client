export interface CartItem {
  productId: string;
  vendorId: string;
  name: string;
  unitLabel: string;
  unitPriceCents: number;
  quantity: number;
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
