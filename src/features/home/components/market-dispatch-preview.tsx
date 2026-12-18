import { Badge, Card } from "@/components";
import { formatCurrency, formatDeliveryEta, formatDistanceKm } from "@/lib";
import type { DeliveryZone, Product, Vendor } from "@/types";

export interface MarketDispatchPreviewProps {
  zone: DeliveryZone;
  eligibleVendors: Vendor[];
  highlightProducts: Product[];
}

export function MarketDispatchPreview({
  zone,
  eligibleVendors,
  highlightProducts,
}: MarketDispatchPreviewProps) {
  const routeStops = eligibleVendors.slice(0, 2);

  return (
    <Card
      variant="elevated"
      padding="none"
      className="overflow-hidden border-border-strong/70"
    >
      <div className="flex items-center justify-between border-b border-border bg-surface-muted/75 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span className="font-display text-xs font-semibold uppercase tracking-wider text-ink">
            Local Market Run • {zone.label}
          </span>
        </div>
        <Badge variant="accent" size="sm">
          {zone.etaWindow}
        </Badge>
      </div>

      <div className="space-y-5 p-5">
        {/* Multi-vendor neighborhood route */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-ink-subtle">
            One local courier collects directly from nearby shelves:
          </p>

          <div className="space-y-2">
            {routeStops.map((vendor, index) => (
              <div
                key={vendor.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-canvas px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft font-mono text-xs font-bold text-primary-ink">
                    0{index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-ink">
                      {vendor.name}
                    </p>
                    <p className="truncate text-xs text-ink-subtle">
                      {vendor.neighborhood} •{" "}
                      {formatDistanceKm(vendor.distanceKm)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-primary-ink tabular-nums">
                  {formatDeliveryEta(
                    vendor.etaMinutesMin,
                    vendor.etaMinutesMax,
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's shelf picks */}
        <div className="space-y-2 border-t border-border/70 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Picked fresh today
            </span>
            <span className="text-xs font-medium text-primary-ink">
              In-store shelf prices
            </span>
          </div>

          <ul className="divide-y divide-border/60">
            {highlightProducts.slice(0, 3).map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {product.name}
                  </p>
                  <p className="truncate text-xs text-ink-subtle">
                    {product.vendorName} • {product.unitLabel}
                  </p>
                </div>
                <span className="shrink-0 font-display text-sm font-bold text-ink tabular-nums">
                  {formatCurrency(product.priceCents)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
