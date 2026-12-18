import { Badge, Button, Card } from "@/components";
import { formatCurrency } from "@/lib";
import type { Product, ProductTag } from "@/types";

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
}

export function ProductCard({ product }: ProductCardProps) {
  const hasDiscount =
    product.compareAtPriceCents !== undefined &&
    product.compareAtPriceCents > product.priceCents;

  return (
    <Card variant="default" padding="sm" className="flex h-full flex-col justify-between">
      <div>
        <div className="relative flex h-32 items-end justify-between rounded-xl border border-border/60 bg-surface-muted/75 p-3">
          <div className="flex flex-wrap gap-1.5">
            {product.tags.slice(0, 2).map((tag) => {
              const meta = TAG_META[tag];
              return (
                <Badge key={tag} variant={meta.variant} size="sm">
                  {meta.label}
                </Badge>
              );
            })}
          </div>
          {product.originNote && (
            <span className="rounded-md bg-surface/90 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
              {product.originNote}
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1">
          <p className="text-xs font-medium text-primary-ink">
            {product.vendorName}
          </p>
          <h3 className="font-display text-sm font-semibold leading-snug text-ink">
            {product.name}
          </h3>
          <p className="text-xs text-ink-subtle">{product.unitLabel}</p>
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

        <Button
          size="sm"
          variant="outline"
          disabled={!product.inStock}
          aria-label={`Add ${product.name} to basket`}
        >
          {product.inStock ? "+ Add" : "Sold out"}
        </Button>
      </div>
    </Card>
  );
}
