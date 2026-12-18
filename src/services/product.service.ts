import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/data";
import type { Category, Product } from "@/types";

/**
 * Fetches grocery marketplace aisle categories.
 */
export async function getCategories(): Promise<Category[]> {
  return MOCK_CATEGORIES;
}

/**
 * Fetches featured neighborhood grocery items.
 */
export async function getFeaturedProducts(
  categorySlug?: string,
): Promise<Product[]> {
  if (!categorySlug) {
    return MOCK_PRODUCTS;
  }
  return MOCK_PRODUCTS.filter(
    (product) => product.categorySlug === categorySlug,
  );
}

export async function getProductsByVendor(vendorId: string): Promise<Product[]> {
  return MOCK_PRODUCTS.filter((product) => product.vendorId === vendorId);
}

export async function getProductBySlug(
  slug: string,
): Promise<Product | undefined> {
  return MOCK_PRODUCTS.find((product) => product.slug === slug);
}
