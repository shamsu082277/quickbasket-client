"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge, Button, Card } from "@/components";
import { ROUTES } from "@/constants";
import { useCart } from "@/features/cart/context/cart-provider";
import { formatCurrency } from "@/lib";
import type { Product, ProductTag } from "@/types";

const AISLE_TINT: Record<string, string> = {
  "fresh-vegetables": "from-primary-soft/80 to-surface-muted/70",
  "rice-grains": "from-warning-soft/75 to-surface-muted/60",
  "lentils-pulses": "from-success-soft/70 to-surface-muted/65",
  "fish-meat": "from-surface-muted to-primary-soft/40",
  "eggs-dairy": "from-warning-soft/75 to-surface-muted/60",
  "cooking-oil-spices": "from-accent-soft/55 to-warning-soft/50",
  "local-fruits": "from-primary-soft/60 to-accent-soft/45",
  "bakery-snacks": "from-accent-soft/85 to-surface-muted/70",
};

const TAG_META: Record<
  ProductTag,
  { label: string; variant: "primary" | "accent" | "success" | "neutral" }
> = {
  organic: { label: "Organic", variant: "success" },
  local: { label: "Local", variant: "primary" },
  "harvest-deal": { label: "Harvest Deal", variant: "accent" },
  "fresh-today": { label: "Fresh Today", variant: "primary" },
  artisan: { label: "Artisan", variant: "neutral" },
};

export interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const { items, changeQuantity } = useCart();
  const quantity =
    items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const hasDiscount =
    product.compareAtPriceCents !== undefined &&
    product.compareAtPriceCents > product.priceCents;

  const gradientTint =
    AISLE_TINT[product.categorySlug] ?? "from-surface-muted to-canvas";
  const productCategory =
    categoryName ?? product.categorySlug.replaceAll("-", " ");
  const stockLabel = !product.inStock
    ? "Out of stock"
    : product.stockCount !== undefined && product.stockCount <= 5
      ? `Only ${product.stockCount} left`
      : "In stock";
  const discountPercent =
    hasDiscount && product.compareAtPriceCents
      ? Math.round(
          ((product.compareAtPriceCents - product.priceCents) /
            product.compareAtPriceCents) *
            100,
        )
      : 0;
  const maxQuantity = product.stockCount ?? Number.POSITIVE_INFINITY;

  return (
    <Card
      variant="interactive"
      padding="sm"
      className="flex h-full flex-col justify-between"
    >
      <div>
        <div
          className={`relative h-36 overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br ${gradientTint}`}
        >
          <Link
            href={ROUTES.productDetail(product.slug)}
            aria-label={`View ${product.name} details`}
            className="absolute inset-0"
          >
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover transition-transform duration-300 hover:scale-105"
            />
          </Link>
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-ink/35 via-transparent to-ink/15 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {product.tags.slice(0, 2).map((tag) => {
                  const meta = TAG_META[tag];
                  return (
                    <Badge key={tag} variant={meta.variant} size="sm">
                      {meta.label}
                    </Badge>
                  );
                })}
                {discountPercent > 0 && (
                  <Badge variant="accent" size="sm">
                    {discountPercent}% off
                  </Badge>
                )}
              </div>
              <Badge
                variant={product.inStock ? "success" : "danger"}
                size="sm"
              >
                {stockLabel}
              </Badge>
            </div>

            <div className="flex items-end justify-between gap-2">
              {product.originNote ? (
                <span className="rounded-lg border border-border/60 bg-surface/92 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                  {product.originNote}
                </span>
              ) : (
                <span />
              )}
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface/90 text-primary-ink shadow-xs"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M5 10h14l-1.5 9h-11Z" />
                  <path d="M9 10V7a3 3 0 0 1 6 0v3" />
                </svg>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1">
          <p className="text-xs font-medium capitalize text-primary-ink">
            {productCategory}
          </p>
          <h3 className="font-display text-sm font-semibold leading-snug text-ink sm:text-[15px]">
            <Link
              href={ROUTES.productDetail(product.slug)}
              className="hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.name}
            </Link>
          </h3>
          <p className="text-xs text-ink-subtle">
            {product.vendorName} · {product.unitLabel}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 pt-2">
        <div className="flex items-baseline gap-1.5 tabular-nums">
          <span className="font-display text-base font-bold text-ink">
            {formatCurrency(product.priceCents)}
          </span>
          {hasDiscount && product.compareAtPriceCents !== undefined && (
            <span className="text-xs text-ink-subtle line-through">
              {formatCurrency(product.compareAtPriceCents)}
            </span>
          )}
        </div>

        {quantity > 0 ? (
          <div className="inline-flex items-center rounded-lg border border-primary/30 bg-primary-soft/60 p-0.5">
            <button
              type="button"
              onClick={() => changeQuantity(product, -1)}
              aria-label={`Decrease quantity of ${product.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-sm font-semibold text-primary-ink hover:bg-surface cursor-pointer"
            >
              −
            </button>
            <span className="min-w-6 text-center text-xs font-bold text-primary-ink tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => changeQuantity(product, 1)}
              aria-label={`Increase quantity of ${product.name}`}
              disabled={quantity >= maxQuantity}
              className="flex h-7 w-7 items-center justify-center rounded-md text-sm font-semibold text-primary-ink hover:bg-surface disabled:opacity-50 cursor-pointer"
            >
              +
            </button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            disabled={!product.inStock}
            onClick={() => changeQuantity(product, 1)}
            aria-label={`Add ${product.name} to basket`}
          >
            {product.inStock ? "Add to Cart" : "Sold out"}
          </Button>
        )}
      </div>
    </Card>
  );
}
