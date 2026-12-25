import { GROCERY_IMAGES } from "@/data/images";
import type { Category, Product, ProductTag } from "@/types";
import { ApiError } from "./api-client";
import { categoryApi, productApi, type ApiCategory, type ApiProduct } from "./quickbasket-api";

const CATEGORY_IMAGE_BY_SLUG: Record<string, string> = {
  "fresh-vegetables": GROCERY_IMAGES.vegetables,
  "rice-grains": GROCERY_IMAGES.rice,
  "lentils-pulses": GROCERY_IMAGES.lentils,
  "fish-meat": GROCERY_IMAGES.fish,
  "eggs-dairy": GROCERY_IMAGES.eggs,
  "cooking-oil-spices": GROCERY_IMAGES.oil,
  "local-fruits": GROCERY_IMAGES.fruit,
  "bakery-snacks": GROCERY_IMAGES.bakery,
};

function iconForCategory(slug: string): Category["iconName"] {
  if (slug.includes("fish") || slug.includes("meat")) return "fish";
  if (slug.includes("fruit")) return "apple";
  if (slug.includes("vegetable")) return "leaf";
  if (slug.includes("dairy") || slug.includes("egg")) return "milk";
  if (slug.includes("bakery")) return "croissant";
  return "jar";
}

function mapCategory(category: ApiCategory): Category {
  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description ?? "",
    itemCount: category.productCount ?? 0,
    imageUrl: category.image ?? CATEGORY_IMAGE_BY_SLUG[category.slug] ?? GROCERY_IMAGES.vegetables,
    iconName: iconForCategory(category.slug),
  };
}

function productImage(product: ApiProduct): string {
  if (product.image) return product.image;
  const slug = product.category.slug;
  if (slug.includes("rice")) return GROCERY_IMAGES.rice;
  if (slug.includes("lentil")) return GROCERY_IMAGES.lentils;
  if (slug.includes("fish")) return GROCERY_IMAGES.fish;
  if (slug.includes("dairy") || slug.includes("egg")) return GROCERY_IMAGES.eggs;
  if (slug.includes("fruit")) return GROCERY_IMAGES.fruit;
  if (slug.includes("oil")) return GROCERY_IMAGES.oil;
  if (slug.includes("bakery")) return GROCERY_IMAGES.bakery;
  return GROCERY_IMAGES.vegetables;
}

function mapProduct(product: ApiProduct): Product {
  const currentPrice = product.discountedPrice ?? product.price;
  const tags: ProductTag[] = ["local"];
  if (product.discountedPrice !== undefined) tags.push("harvest-deal");

  return {
    id: product.id,
    slug: product.id,
    name: product.name,
    vendorId: product.shop.id,
    vendorName: product.shop.name,
    categorySlug: product.category.slug,
    unitLabel: product.unit,
    priceCents: Math.round(currentPrice * 100),
    ...(product.discountedPrice !== undefined
      ? { compareAtPriceCents: Math.round(product.price * 100) }
      : {}),
    inStock: product.isAvailable && product.stockQuantity > 0,
    stockCount: product.stockQuantity,
    imageUrl: productImage(product),
    tags,
    ...(product.description ? { originNote: product.description } : {}),
  };
}

export async function getCategories(shopId?: string): Promise<Category[]> {
  const categories = await categoryApi.list(shopId);
  return categories.map(mapCategory);
}

export async function getFeaturedProducts(
  categorySlug?: string,
): Promise<Product[]> {
  const categories = categorySlug ? await categoryApi.list() : [];
  const categoryId = categories.find((category) => category.slug === categorySlug)?.id;
  const page = await productApi.list({ categoryId, pageSize: 100, sortBy: "popularity" });
  return page.products.map(mapProduct);
}

export interface FeaturedProductPage {
  products: Product[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalProducts: number;
    limit: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export async function getFeaturedProductPage(
  page = 1,
  limit = 9,
  categoryId?: string,
  sortBy: "recommended" | "newest" | "price_asc" | "price_desc" | "name_asc" | "name_desc" | "popularity" = "recommended",
): Promise<FeaturedProductPage> {
  const result = await productApi.list({
    categoryId,
    page,
    pageSize: limit,
    sortBy,
  });
  return {
    products: result.products.map(mapProduct),
    pagination: {
      ...result.pagination,
      limit,
      totalProducts: result.pagination.totalProducts ?? 0,
    },
  };
}

export async function searchProducts(query: string): Promise<Product[]> {
  const page = await productApi.list({ q: query, pageSize: 100, sortBy: "popularity" });
  return page.products.map(mapProduct);
}

export async function getProductsByVendor(vendorId: string): Promise<Product[]> {
  const page = await productApi.byShop(vendorId);
  return page.products.map(mapProduct);
}

export async function getProductBySlug(
  slug: string,
): Promise<Product | undefined> {
  if (!/^[a-f\d]{24}$/i.test(slug)) return undefined;
  try {
    return mapProduct(await productApi.get(slug));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const products = await Promise.all(ids.map((id) => productApi.get(id)));
  return products
    .filter((product) => product.isAvailable && product.stockQuantity > 0)
    .map(mapProduct);
}
