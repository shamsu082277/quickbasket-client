"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Container, Input, Section } from "@/components";
import { useDebounce } from "@/hooks";
import { searchProducts } from "@/services";
import type { Product } from "@/types";
import { ProductCard } from "./product-card";

const QUICK_SEARCH_TERMS = [
  "Rice",
  "Masoor dal",
  "Potatoes",
  "Hilsa fish",
  "Mustard oil",
  "Mangoes",
];

export function ProductSearchSection() {
  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebounce(searchInput, 180);
  const normalizedQuery = debouncedQuery.trim().toLowerCase();
  const [matchingProducts, setMatchingProducts] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    if (!normalizedQuery) {
      setMatchingProducts([]);
      setSearchError("");
      setIsSearching(false);
      return;
    }

    let active = true;
    setIsSearching(true);
    setSearchError("");
    searchProducts(normalizedQuery)
      .then((results) => {
        if (active) setMatchingProducts(results);
      })
      .catch((error: unknown) => {
        if (active) {
          setMatchingProducts([]);
          setSearchError(
            error instanceof Error ? error.message : "Product search failed.",
          );
        }
      })
      .finally(() => {
        if (active) setIsSearching(false);
      });

    return () => {
      active = false;
    };
  }, [normalizedQuery]);

  const hasActiveSearch = normalizedQuery.length > 0;

  return (
    <Section
      id="search-groceries"
      spacing="sm"
      className="border-b border-border/70 bg-surface"
    >
      <Container>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
              Search local grocery shelves
            </h2>
            <p className="text-sm text-ink-muted">
              Find everyday Bangladeshi groceries from nearby neighborhood shops.
            </p>
          </div>

          <div className="w-full lg:max-w-xl">
            <Input
              type="search"
              inputSize="lg"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search grocery products across nearby shops"
              placeholder="Try “rice”, “masoor dal”, “hilsa”, or “mangoes”..."
              leftElement={
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4.5 w-4.5 text-primary"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              }
              rightElement={
                searchInput ? (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    className="rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                  >
                    Clear
                  </button>
                ) : undefined
              }
            />

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-ink-subtle">
                Popular searches:
              </span>
              {QUICK_SEARCH_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setSearchInput(term)}
                  className="rounded-full border border-border bg-canvas px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-primary/40 hover:bg-primary-soft/50 hover:text-primary-ink cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>

        {hasActiveSearch && (
          <div className="mt-6 border-t border-border/70 pt-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="primary" size="sm">
                  {matchingProducts.length}{" "}
                  {matchingProducts.length === 1 ? "match" : "matches"}
                </Badge>
                <span className="text-sm text-ink-muted">
                  Results for{" "}
                  <strong className="font-semibold text-ink">
                    &ldquo;{debouncedQuery.trim()}&rdquo;
                  </strong>
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearchInput("")}
              >
                Reset search
              </Button>
            </div>

            {isSearching ? (
              <p role="status" className="text-sm text-ink-muted">Searching live products...</p>
            ) : searchError ? (
              <p role="alert" className="text-sm text-danger">
                Product search is unavailable: {searchError}
              </p>
            ) : matchingProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {matchingProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border-strong bg-canvas px-6 py-8 text-center">
                <p className="font-display text-base font-semibold text-ink">
                  No shelf items matched &ldquo;{debouncedQuery.trim()}&rdquo;
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Try searching for rice, lentils, vegetables, fresh fish, or
                  seasonal fruit.
                </p>
              </div>
            )}
          </div>
        )}
      </Container>
    </Section>
  );
}
