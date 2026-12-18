"use client";

import { useMemo, useState } from "react";
import { Badge, Button, Card, Input } from "@/components";
import {
  filterAndSortProducts,
  type ProductAvailabilityFilter,
  type ProductPriceSort,
} from "../utils/product-filters";
import { ProductCard } from "./product-card";
import type { Category, Product } from "@/types";

export interface ShopProductCatalogProps {
  products: Product[];
  categories: Category[];
  quantities: Record<string, number>;
  onUpdateQuantity: (productId: string, delta: number) => void;
}

export function ShopProductCatalog({
  products,
  categories,
  quantities,
  onUpdateQuantity,
}: ShopProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [availability, setAvailability] =
    useState<ProductAvailabilityFilter>("all");
  const [sortBy, setSortBy] = useState<ProductPriceSort>("recommended");

  const shopCategories = useMemo(
    () =>
      categories.filter((category) =>
        products.some((product) => product.categorySlug === category.slug),
      ),
    [categories, products],
  );

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        searchQuery,
        categorySlug: selectedCategory,
        availability,
        sortBy,
      }),
    [products, searchQuery, selectedCategory, availability, sortBy],
  );

  const hasActiveFilters =
    searchQuery.length > 0 ||
    selectedCategory !== null ||
    availability !== "all" ||
    sortBy !== "recommended";

  function clearFilters() {
    setSearchQuery("");
    setSelectedCategory(null);
    setAvailability("all");
    setSortBy("recommended");
  }

  return (
    <section aria-labelledby="shop-products-heading" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <h2
            id="shop-products-heading"
            className="font-display text-2xl font-bold text-ink sm:text-3xl"
          >
            Shop the shelves
          </h2>
          <p className="text-sm text-ink-muted">
            Browse this shop&apos;s fresh picks and everyday essentials.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:w-[32rem]">
          <Input
            type="search"
            inputSize="md"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search products in this shop"
            placeholder="Search this shop..."
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="sr-only" htmlFor="shop-price-sort">
              Sort products by price
            </label>
            <select
              id="shop-price-sort"
              value={sortBy}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (
                  value === "recommended" ||
                  value === "price-ascending" ||
                  value === "price-descending"
                ) {
                  setSortBy(value);
                }
              }}
              className="h-11 min-w-0 rounded-xl border border-border bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
            >
              <option value="recommended">Recommended</option>
              <option value="price-ascending">Price: low to high</option>
              <option value="price-descending">Price: high to low</option>
            </select>

            <label className="sr-only" htmlFor="shop-stock-filter">
              Filter by availability
            </label>
            <select
              id="shop-stock-filter"
              value={availability}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (
                  value === "all" ||
                  value === "in-stock" ||
                  value === "out-of-stock"
                ) {
                  setAvailability(value);
                }
              }}
              className="h-11 min-w-0 rounded-xl border border-border bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
            >
              <option value="all">All availability</option>
              <option value="in-stock">In stock</option>
              <option value="out-of-stock">Out of stock</option>
            </select>
          </div>
        </div>
      </div>

      <nav
        aria-label="Shop product categories"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          aria-pressed={selectedCategory === null}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            selectedCategory === null
              ? "bg-primary text-white"
              : "border border-border bg-surface text-ink-muted hover:border-primary/40 hover:text-primary"
          }`}
        >
          All products
        </button>
        {shopCategories.map((category) => {
          const isSelected = selectedCategory === category.slug;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() =>
                setSelectedCategory(isSelected ? null : category.slug)
              }
              aria-pressed={isSelected}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isSelected
                  ? "bg-primary text-white"
                  : "border border-border bg-surface text-ink-muted hover:border-primary/40 hover:text-primary"
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="primary" size="sm">
          {visibleProducts.length}{" "}
          {visibleProducts.length === 1 ? "product" : "products"}
        </Badge>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {visibleProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={
                categories.find(
                  (category) => category.slug === product.categorySlug,
                )?.name
              }
              quantity={quantities[product.id] ?? 0}
              onUpdateQuantity={onUpdateQuantity}
            />
          ))}
        </div>
      ) : (
        <Card
          variant="muted"
          padding="lg"
          className="text-center"
          role="status"
        >
          <h3 className="font-display text-lg font-bold text-ink">
            No products match these filters
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Try a different search, category, or availability option.
          </p>
          {hasActiveFilters && (
            <Button className="mt-4" variant="outline" onClick={clearFilters}>
              Show all products
            </Button>
          )}
        </Card>
      )}
    </section>
  );
}
