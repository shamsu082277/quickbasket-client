export type AsyncStatus = "idle" | "loading" | "success" | "error";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface DeliveryZone {
  id: string;
  label: string;
  postalCode: string;
  city: string;
  etaWindow: string;
  summary: string;
  coordinates?: Coordinates;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
