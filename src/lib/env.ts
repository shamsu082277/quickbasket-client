export const env = {
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
    "http://localhost:5000",
  isProduction: process.env.NODE_ENV === "production",
} as const;
