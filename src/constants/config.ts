export const APP_CONFIG = {
  defaultPageSize: 12,
  maxSearchQueryLength: 80,
  searchDebounceMs: 250,
  requestTimeoutMs: 10000,
  defaultDeliveryRadiusKm: 8,
  storageKeys: {
    deliveryZone: "qb_delivery_zone",
    cartDraft: "qb_cart_draft",
  },
} as const;
