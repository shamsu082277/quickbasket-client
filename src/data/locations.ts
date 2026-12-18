import type { DeliveryZone } from "@/types";

export const MOCK_DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: "zone-greenwood",
    label: "Greenwood District",
    postalCode: "98103",
    city: "Seattle",
    etaWindow: "15–30 min",
    summary: "Walkable organic markets, sourdough bakeries & creameries",
  },
  {
    id: "zone-maple",
    label: "Maple Corner",
    postalCode: "98115",
    city: "Seattle",
    etaWindow: "20–35 min",
    summary: "Artisan bakeries, corner grocers & neighborhood spice shops",
  },
  {
    id: "zone-pier",
    label: "Pier & Waterfront",
    postalCode: "98101",
    city: "Seattle",
    etaWindow: "25–40 min",
    summary: "Daily-catch fishmongers, urban markets & espresso roasters",
  },
  {
    id: "zone-oakridge",
    label: "Oakridge Village",
    postalCode: "98107",
    city: "Seattle",
    etaWindow: "20–35 min",
    summary: "Farm stands, glass-bottle dairy & fresh produce grocers",
  },
];
