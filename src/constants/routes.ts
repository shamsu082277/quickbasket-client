export const ROUTES = {
  home: "/",
  stores: "/stores",
  storeDetail: (slug: string) => `/stores/${slug}`,
  categories: "/categories",
  categoryDetail: (slug: string) => `/categories/${slug}`,
  cart: "/cart",
  checkout: "/checkout",
  orders: "/orders",
  vendorPortal: "/vendor",
} as const;
