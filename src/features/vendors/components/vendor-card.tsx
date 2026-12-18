import {
  Badge,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components";
import { formatCurrency, formatDeliveryEta, formatDistanceKm } from "@/lib";
import type { Vendor } from "@/types";

const ACCENT_SURFACE: Record<Vendor["accentTone"], string> = {
  emerald: "bg-primary-soft text-primary-ink",
  clementine: "bg-accent-soft text-accent-ink",
  ochre: "bg-warning-soft text-warning",
  sage: "bg-surface-muted text-ink-muted",
};

export interface VendorCardProps {
  vendor: Vendor;
}

export function VendorCard({ vendor }: VendorCardProps) {
  const isClosingSoon = vendor.status === "closing-soon";

  return (
    <Card variant="interactive" className="flex h-full flex-col justify-between">
      <div>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${ACCENT_SURFACE[vendor.accentTone]}`}
              aria-hidden="true"
            >
              {vendor.name.slice(0, 2).toUpperCase()}
            </div>

            <div className="flex flex-wrap justify-end gap-1.5">
              {vendor.isExpress && (
                <Badge variant="accent" size="sm">
                  Express
                </Badge>
              )}
              <Badge variant={isClosingSoon ? "warning" : "primary"} size="sm">
                {isClosingSoon
                  ? `Closes ${vendor.openUntil}`
                  : formatDeliveryEta(vendor.etaMinutesMin, vendor.etaMinutesMax)}
              </Badge>
            </div>
          </div>

          <div className="mt-2.5 space-y-1">
            <CardTitle className="text-base">{vendor.name}</CardTitle>
            <p className="text-xs font-medium text-ink-subtle">
              {vendor.neighborhood} • {formatDistanceKm(vendor.distanceKm)} away
              {" • "}Open until {vendor.openUntil}
            </p>
          </div>
        </CardHeader>

        <CardContent className="mt-3">
          <p className="line-clamp-2 text-sm leading-relaxed text-ink-muted">
            {vendor.tagline}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {vendor.specialtyHighlights.map((item) => (
              <Badge key={item} variant="neutral" size="sm">
                {item}
              </Badge>
            ))}
          </div>
        </CardContent>
      </div>

      <CardFooter className="text-xs text-ink-muted">
        <span className="font-medium text-ink tabular-nums">
          ★ {vendor.rating.toFixed(1)}{" "}
          <span className="font-normal text-ink-subtle">
            ({vendor.reviewCount})
          </span>
        </span>
        <span className="tabular-nums text-right">
          {formatCurrency(vendor.deliveryFeeCents)} delivery
          {vendor.freeDeliveryThresholdCents
            ? ` • Free over ${formatCurrency(vendor.freeDeliveryThresholdCents)}`
            : ""}
        </span>
      </CardFooter>
    </Card>
  );
}
