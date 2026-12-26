import { apiRequest } from "./api-client";

export type ApiRole = "admin" | "manager" | "customer";
export type RegistrationRole = "manager" | "customer";

export interface ApiUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  role: ApiRole;
  accountStatus: "active" | "suspended" | "pending_verification";
}

export interface ApiPublicProfile {
  name: string;
  username: string;
  profilePicture?: string;
}

export interface AuthPayload {
  user: ApiUser;
  accessToken?: string;
}

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  productCount?: number;
}

export interface ApiShop {
  id: string;
  name: string;
  description?: string;
  image?: string;
  address: string;
  city?: string;
  area?: string;
  locality: string;
  localityType: "city" | "town" | "village" | "rural";
  location: GeoPoint;
  openingHours: Array<{
    day: string;
    openTime?: string;
    closeTime?: string;
    isClosed: boolean;
  }>;
  availability: "open" | "closed" | "temporarily_unavailable";
  estimatedPreparationMinutes: number;
  minimumOrder?: number;
  distanceKm?: number;
  estimatedTravelMinutes?: number;
  estimatedDeliveryMinutes?: number;
  eligible?: boolean;
}

export interface NearbyShopsResponse {
  requestedAvailability: string;
  shops: ApiShop[];
  eligibleShops: ApiShop[];
  alternatives: ApiShop[];
  deliveryEstimate: {
    targetMinutes: number;
    guaranteed: false;
    method: string;
  };
}

export interface ApiProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  discountedPrice?: number;
  unit: string;
  stockQuantity: number;
  image?: string;
  isAvailable: boolean;
  salesCount: number;
  shop: { id: string; name: string; availability: string };
  category: { id: string; name: string; slug: string };
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalProducts?: number;
  totalOrders?: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProductPage {
  products: ApiProduct[];
  pagination: Pagination;
}

export interface ApiCart {
  id: string | null;
  revision: number;
  shop: { id: string; name: string; availability: string } | null;
  items: Array<{
    productId: string;
    name: string;
    unit: string;
    image?: string;
    quantity: number;
    unitPrice: number;
    regularUnitPrice: number;
    discount: number;
    available: boolean;
    stockQuantity: number;
  }>;
  subtotal: number;
  discount: number;
  total: number;
}

export interface ApiAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  streetAddress: string;
  locality: string;
  localityType: "city" | "town" | "village" | "rural";
  city?: string;
  area?: string;
  postalCode?: string;
  location?: GeoPoint;
  isDefault: boolean;
}

export interface CreateAddressInput {
  label: string;
  recipientName: string;
  phone: string;
  streetAddress: string;
  locality: string;
  localityType: ApiAddress["localityType"];
  city?: string;
  area?: string;
  postalCode?: string;
  location: GeoPoint;
  isDefault?: boolean;
}

export interface ApiOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  shopId: string;
  addressId: string;
  contactNumber: string;
  deliveryAddress: Omit<ApiAddress, "id" | "label" | "location" | "isDefault">;
  paymentMethod: "cash_on_delivery" | "card" | "mobile_banking" | "wallet" | "other";
  items: Array<{
    productId: string;
    name: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    regularUnitPrice: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "ready_for_delivery"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  paymentStatus?: "pending" | "paid" | "failed" | "cancelled" | "refunded";
  createdAt: string;
}

export interface ApiOrderPage {
  orders: ApiOrder[];
  pagination: Pagination;
}

export interface CheckoutResult {
  order: ApiOrder;
  payment: {
    id: string;
    status: string;
    method: ApiOrder["paymentMethod"];
    amount: number;
    currency: string;
  };
}

export interface DashboardData {
  summary: {
    orderCount: number;
    deliveredOrderCount: number;
    cancelledOrderCount: number;
    orderValue: number;
    deliveredOrderValue: number;
    paidAmount: number;
    lowStockProductCount: number | null;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    shopId: string;
    status: string;
    total: number;
    createdAt: string | null;
  }>;
  pagination: Pagination;
}

export interface AssistantReply {
  message: string;
  recommendedProductIds: string[];
}

export interface ApiPayment {
  id: string;
  orderId: string;
  orderNumber?: string;
  orderStatus?: ApiOrder["status"];
  method: ApiOrder["paymentMethod"];
  status: string;
  amount: number;
  currency: string;
  transactionId?: string;
  attemptsCount?: number;
  paidAt?: string;
  createdAt?: string;
}

export interface PaymentPage {
  payment: ApiPayment;
  checkoutUrl: string;
}

export interface PaymentPageResult {
  payments: ApiPayment[];
  pagination: Pagination;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<AuthPayload>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    }),
  googleLogin: (credential: string) =>
    apiRequest<AuthPayload>("/api/auth/google", {
      method: "POST",
      body: { credential },
    }),
  register: (input: {
    name: string;
    username?: string;
    profilePicture?: string;
    email: string;
    password: string;
    role: RegistrationRole;
  }) =>
    apiRequest<AuthPayload>("/api/auth/register", {
      method: "POST",
      body: input,
    }),
  publicProfile: (username: string) =>
    apiRequest<ApiPublicProfile>(`/api/auth/profiles/${encodeURIComponent(username)}`),
  me: () => apiRequest<ApiUser>("/api/auth/me"),
  updateProfile: (input: {
    name?: string;
    username?: string;
    email?: string;
    phoneNumber?: string;
    address?: string;
  }) =>
    apiRequest<ApiUser>("/api/auth/me", { method: "PATCH", body: input }),
  logout: () => apiRequest<void>("/api/auth/logout", { method: "POST" }),
  managers: () => apiRequest<ApiUser[]>("/api/auth/managers"),
  customers: () => apiRequest<ApiUser[]>("/api/auth/customers"),
  approveManager: (managerId: string) =>
    apiRequest<ApiUser>(`/api/auth/managers/${managerId}/approve`, { method: "PATCH" }),
};

export const categoryApi = {
  list: (shopId?: string) =>
    apiRequest<ApiCategory[]>("/api/categories", {
      params: { shopId },
    }),
  create: (input: { name: string; slug: string; description?: string; image?: string }) =>
    apiRequest<ApiCategory>("/api/categories", { method: "POST", body: input }),
  update: (categoryId: string, input: { name?: string; slug?: string; description?: string; image?: string }) =>
    apiRequest<ApiCategory>(`/api/categories/${categoryId}`, { method: "PATCH", body: input }),
  deactivate: (categoryId: string) =>
    apiRequest<void>(`/api/categories/${categoryId}`, { method: "DELETE" }),
};

export const shopApi = {
  nearby: (latitude: number, longitude: number, categoryId?: string) =>
    apiRequest<NearbyShopsResponse>("/api/shops/nearby", {
      params: { latitude, longitude, categoryId },
    }),
  get: (shopId: string) => apiRequest<ApiShop>(`/api/shops/${shopId}`),
  mine: () => apiRequest<ApiShop[]>("/api/shops/mine"),
  adminList: () => apiRequest<ApiShop[]>("/api/shops/admin"),
  updateAvailability: (shopId: string, availability: ApiShop["availability"]) =>
    apiRequest<ApiShop>(`/api/shops/${shopId}/availability`, {
      method: "PATCH",
      body: { availability },
    }),
  create: (input: {
    name: string;
    description?: string;
    image?: string;
    address: string;
    city?: string;
    area?: string;
    locality: string;
    localityType: ApiShop["localityType"];
    location: GeoPoint;
    openingHours: ApiShop["openingHours"];
    estimatedPreparationMinutes: number;
    minimumOrder?: number;
    managerId?: string;
  }) => apiRequest<ApiShop>("/api/shops", { method: "POST", body: input }),
  assignManager: (shopId: string, managerId: string) =>
    apiRequest<ApiShop>(`/api/shops/${shopId}/manager`, {
      method: "PATCH",
      body: { managerId },
    }),
};

export const productApi = {
  list: (params: {
    shopId?: string;
    categoryId?: string;
    q?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: "recommended" | "newest" | "price_asc" | "price_desc" | "name_asc" | "name_desc" | "popularity";
    page?: number;
    pageSize?: number;
  } = {}) =>
    apiRequest<ProductPage>("/api/products", {
      params: { ...params, availability: "available" },
    }),
  byShop: (shopId: string, page = 1, pageSize = 100) =>
    apiRequest<ProductPage>(`/api/products/shop/${shopId}`, {
      params: { page, pageSize, availability: "available" },
    }),
  get: (productId: string) => apiRequest<ApiProduct>(`/api/products/${productId}`),
  managed: (shopId: string, page = 1, pageSize = 100) =>
    apiRequest<ProductPage>(`/api/products/manage/shop/${shopId}`, {
      params: { page, pageSize, availability: "all" },
    }),
  create: (shopId: string, input: {
    categoryId: string;
    name: string;
    description?: string;
    price: number;
    discountedPrice?: number;
    unit: string;
    stockQuantity: number;
    image?: string;
    isAvailable?: boolean;
  }) => apiRequest<ApiProduct>(`/api/products/shop/${shopId}`, { method: "POST", body: input }),
  updateStock: (productId: string, stockQuantity: number) =>
    apiRequest<ApiProduct>(`/api/products/${productId}/stock`, {
      method: "PATCH",
      body: { stockQuantity },
    }),
  update: (productId: string, input: {
    categoryId?: string;
    name?: string;
    description?: string;
    price?: number;
    discountedPrice?: number | null;
    unit?: string;
    image?: string;
    isAvailable?: boolean;
  }) => apiRequest<ApiProduct>(`/api/products/${productId}`, { method: "PATCH", body: input }),
  deactivate: (productId: string) =>
    apiRequest<void>(`/api/products/${productId}`, { method: "DELETE" }),
};

export const cartApi = {
  get: () => apiRequest<ApiCart>("/api/cart"),
  add: (productId: string, quantity = 1) =>
    apiRequest<ApiCart>("/api/cart/items", {
      method: "POST",
      body: { productId, quantity },
    }),
  update: (productId: string, quantity: number) =>
    apiRequest<ApiCart>(`/api/cart/items/${productId}`, {
      method: "PATCH",
      body: { quantity },
    }),
  remove: (productId: string) =>
    apiRequest<ApiCart>(`/api/cart/items/${productId}`, { method: "DELETE" }),
  clear: () => apiRequest<ApiCart>("/api/cart", { method: "DELETE" }),
};

export const addressApi = {
  list: () => apiRequest<ApiAddress[]>("/api/addresses"),
  create: (input: CreateAddressInput) =>
    apiRequest<ApiAddress>("/api/addresses", { method: "POST", body: input }),
};

export const orderApi = {
  checkout: (input: {
    addressId: string;
    contactNumber: string;
    paymentMethod: ApiOrder["paymentMethod"];
    idempotencyKey: string;
  }) => apiRequest<CheckoutResult>("/api/orders", { method: "POST", body: input }),
  customerOrders: (page = 1, pageSize = 20) =>
    apiRequest<ApiOrderPage>("/api/orders/me", { params: { page, pageSize } }),
  adminOrders: (page = 1, pageSize = 100) =>
    apiRequest<ApiOrderPage>("/api/orders/admin", { params: { page, pageSize } }),
  cancel: (orderId: string) =>
    apiRequest<ApiOrder>(`/api/orders/${orderId}/cancel`, { method: "PATCH" }),
  shopOrders: (shopId: string, page = 1, pageSize = 20) =>
    apiRequest<ApiOrderPage>(`/api/orders/shop/${shopId}`, { params: { page, pageSize } }),
  updateStatus: (orderId: string, status: ApiOrder["status"]) =>
    apiRequest<ApiOrder>(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      body: { status },
    }),
};

export const analyticsApi = {
  admin: () => apiRequest<DashboardData>("/api/analytics/admin"),
  customer: () => apiRequest<DashboardData>("/api/analytics/me"),
  shop: (shopId: string) => apiRequest<DashboardData>(`/api/analytics/shops/${shopId}`),
};

export const paymentApi = {
  methods: () =>
    apiRequest<{ cashOnDelivery: true; stripe: boolean }>("/api/payments/methods"),
  myHistory: (page = 1, pageSize = 100, status?: string) =>
    apiRequest<PaymentPageResult>("/api/payments/me", {
      params: { page, pageSize, ...(status ? { status } : {}) },
    }),
  adminHistory: (page = 1, pageSize = 100, status?: string) =>
    apiRequest<PaymentPageResult>("/api/payments/admin", {
      params: { page, pageSize, ...(status ? { status } : {}) },
    }),
  initiate: (orderId: string) =>
    apiRequest<PaymentPage>(`/api/payments/orders/${orderId}/initiate`, {
      method: "POST",
      body: {},
    }),
  cancelSession: (orderId: string) =>
    apiRequest<ApiPayment>(`/api/payments/orders/${orderId}/cancel`, {
      method: "POST",
      body: {},
    }),
  statusForOrder: (orderId: string) =>
    apiRequest<ApiPayment>(`/api/payments/orders/${orderId}/status`),
  verify: (paymentId: string, valId: string) =>
    apiRequest<ApiPayment>(`/api/payments/${paymentId}/verify`, {
      method: "POST",
      body: { val_id: valId },
    }),
};

export const assistantApi = {
  recommend: (message: string) =>
    apiRequest<AssistantReply>("/api/assistant/grocery-recommendations", {
      method: "POST",
      body: { message },
      timeoutMs: 70_000,
    }),
};

