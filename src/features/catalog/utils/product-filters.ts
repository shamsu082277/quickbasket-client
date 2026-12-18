import type { Product } from "@/types";

export type ProductAvailabilityFilter = "all" | "in-stock" | "out-of-stock";
export type ProductPriceSort =
  | "recommended"
  | "price-ascending"
  | "price-descending";

export interface ProductFilters {
  searchQuery?: string;
  categorySlug?: string | null;
  availability?: ProductAvailabilityFilter;
  sortBy?: ProductPriceSort;
}

export function filterAndSortProducts(
  products: Product[],
  {
    searchQuery = "",
    categorySlug = null,
    availability = "all",
    sortBy = "recommended",
  }: ProductFilters = {},
): Product[] {
  const query = searchQuery.trim().toLocaleLowerCase();
  const filtered = products.filter((product) => {
    if (categorySlug && product.categorySlug !== categorySlug) {
      return false;
    }
    if (availability === "in-stock" && !product.inStock) {
      return false;
    }
    if (availability === "out-of-stock" && product.inStock) {
      return false;
    }
    if (!query) {
      return true;
    }

    const searchableText = [
      product.name,
      product.categorySlug.replaceAll("-", " "),
      product.vendorName,
      product.originNote ?? "",
      ...product.tags,
    ]
      .join(" ")
      .toLocaleLowerCase();

    return searchableText.includes(query);
  });

  if (sortBy === "price-ascending") {
    return filtered.sort((left, right) => left.priceCents - right.priceCents);
  }
  if (sortBy === "price-descending") {
    return filtered.sort((left, right) => right.priceCents - left.priceCents);
  }

  return filtered;
}
