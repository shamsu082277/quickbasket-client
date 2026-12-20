import { Badge, Card } from "@/components";
import { formatCurrency, formatDeliveryEta, formatDistanceKm } from "@/lib";
import type { Product, SelectedDeliveryLocation, Vendor } from "@/types";

export interface MarketDispatchPreviewProps {
  location: SelectedDeliveryLocation;
  eligibleVendors: Vendor[];
  highlightProducts: Product[];
}

export function MarketDispatchPreview({
  location,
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
            className={
              location.serviceable
                ? "h-2.5 w-2.5 rounded-full bg-primary"
                : "h-2.5 w-2.5 rounded-full bg-warning"
            }
            aria-hidden="true"
          />
          <span className="font-display text-xs font-semibold uppercase tracking-wider text-ink">
            Local Market Run • {location.localityName}
          </span>
        </div>
        <Badge
          variant={location.serviceable ? "accent" : "warning"}
          size="sm"
        >
          {location.serviceable
            ? (location.zone?.etaWindow ?? "Local window")
            : "Outside radius"}
        </Badge>
      </div>

      <div className="space-y-5 p-5">
        {location.serviceable && routeStops.length > 0 ? (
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
                        {vendor.neighborhood}
                        {vendor.distanceKm !== undefined && (
                          <> • {formatDistanceKm(vendor.distanceKm)}</>
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-primary-ink tabular-nums">
                    {vendor.etaMinutesMin !== undefined && vendor.etaMinutesMax !== undefined
                      ? formatDeliveryEta(vendor.etaMinutesMin, vendor.etaMinutesMax)
                      : "Estimate unavailable"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-warning/35 bg-warning-soft/45 p-4 text-xs leading-relaxed text-warning">
            <p className="font-display text-sm font-bold">
              No active courier route for this location yet
            </p>
            <p className="mt-1">
              We don’t currently have participating neighborhood grocers within
              range of {location.displayAddress}. Select another city, town,
              village, or rural route to preview local shops.
            </p>
          </div>
        )}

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
