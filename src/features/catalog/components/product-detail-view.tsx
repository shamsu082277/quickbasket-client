"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Badge, Button, Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";
import { formatCurrency } from "@/lib";
import type { Product, Vendor } from "@/types";

export interface ProductDetailViewProps {
  product: Product;
  vendor: Vendor;
  categoryName: string;
}

export function ProductDetailView({
  product,
  vendor,
  categoryName,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(0);
  const hasDiscount =
    product.compareAtPriceCents !== undefined &&
    product.compareAtPriceCents > product.priceCents;
  const discountPercent =
    hasDiscount && product.compareAtPriceCents
      ? Math.round(
          ((product.compareAtPriceCents - product.priceCents) /
            product.compareAtPriceCents) *
            100,
        )
      : 0;
  const maxQuantity = product.stockCount ?? Number.POSITIVE_INFINITY;

  function addToCart() {
    if (product.inStock) {
      setQuantity((current) => Math.min(current + 1, maxQuantity));
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader basketCount={quantity} />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-5">
            <Link
              href={ROUTES.storeDetail(vendor.slug)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-ink hover:text-primary"
            >
              <span aria-hidden="true">←</span> Back to {vendor.name}
            </Link>

            <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
              <div className="relative min-h-80 overflow-hidden rounded-3xl border border-border bg-surface shadow-card sm:min-h-[30rem]">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                {discountPercent > 0 && (
                  <Badge
                    variant="accent"
                    className="absolute left-4 top-4 shadow-card"
                  >
                    {discountPercent}% off
                  </Badge>
                )}
              </div>

              <Card
                variant="elevated"
                className="flex flex-col justify-center p-6 sm:p-8"
              >
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">{categoryName}</Badge>
                    <Badge variant={product.inStock ? "success" : "danger"}>
                      {product.inStock
                        ? product.stockCount !== undefined &&
                          product.stockCount <= 5
                          ? `Only ${product.stockCount} left`
                          : "In stock"
                        : "Out of stock"}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-primary-ink">
                      <Link
                        href={ROUTES.storeDetail(vendor.slug)}
                        className="hover:underline"
                      >
                        {vendor.name}
                      </Link>
                    </p>
                    <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
                      {product.name}
                    </h1>
                    <p className="text-sm text-ink-muted">
                      {product.unitLabel}
                    </p>
                  </div>

                  {product.originNote && (
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {product.originNote}
                    </p>
                  )}

                  <div className="flex items-baseline gap-3 border-y border-border/70 py-4">
                    <span className="font-display text-3xl font-bold text-ink tabular-nums">
                      {formatCurrency(product.priceCents)}
                    </span>
                    {hasDiscount && product.compareAtPriceCents !== undefined && (
                      <span className="text-base text-ink-subtle line-through tabular-nums">
                        {formatCurrency(product.compareAtPriceCents)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {quantity > 0 ? (
                      <div className="inline-flex h-12 items-center rounded-xl border border-primary/30 bg-primary-soft/60 p-1">
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((current) => Math.max(0, current - 1))
                          }
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg font-semibold text-primary-ink hover:bg-surface"
                        >
                          −
                        </button>
                        <span className="min-w-10 text-center font-bold text-primary-ink tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={addToCart}
                          disabled={quantity >= maxQuantity}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg font-semibold text-primary-ink hover:bg-surface disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <Button
                        size="lg"
                        onClick={addToCart}
                        disabled={!product.inStock}
                      >
                        {product.inStock ? "Add to Cart" : "Out of stock"}
                      </Button>
                    )}
                    {quantity > 0 && (
                      <p role="status" className="text-sm font-medium text-success">
                        {quantity} added to your basket
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
