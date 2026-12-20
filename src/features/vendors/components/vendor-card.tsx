import Image from "next/image";
import Link from "next/link";
import {
  Badge,
  Card,
} from "@/components";
import { ROUTES } from "@/constants";
import { formatCurrency, formatDeliveryEta, formatDistanceKm } from "@/lib";
import type { Vendor, VendorCategory } from "@/types";
import { TARGET_DELIVERY_MINUTES } from "../utils/shop-discovery";

const CATEGORY_LABELS: Record<VendorCategory, string> = {
  "local-grocery": "Neighborhood shop",
  "organic-grocer": "Grocery store",
  bakery: "Bakery & snacks",
  "butcher-seafood": "Fish & meat market",
  "dairy-creamery": "Dairy & eggs",
  "pantry-specialty": "General store",
  "farmers-stand": "Local bazar",
};

export interface VendorCardProps {
  vendor: Vendor;
  meetsDeliveryTarget?: boolean;
}

export function VendorCard({
  vendor,
  meetsDeliveryTarget = false,
}: VendorCardProps) {
  const isAvailable = vendor.status !== "closed";
  const availabilityLabel =
    vendor.status === "closed"
      ? "Closed"
      : vendor.status === "closing-soon"
        ? `Closing ${vendor.openUntil}`
        : "Open now";
  const availabilityVariant =
    vendor.status === "closed"
      ? "neutral"
      : vendor.status === "closing-soon"
        ? "warning"
        : "success";
  const hasEta =
    vendor.etaMinutesMin !== undefined && vendor.etaMinutesMax !== undefined;

  return (
    <Card
      variant="interactive"
      padding="none"
      className="flex h-full flex-col overflow-hidden"
    >
      <div className="relative h-44 overflow-hidden bg-surface-muted">
        <Image
          src={vendor.coverImageUrl}
          alt={`${vendor.name} shop`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <Badge
            variant={availabilityVariant}
            className="bg-surface/95 text-ink shadow-sm"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${vendor.status === "open" ? "bg-success" : vendor.status === "closing-soon" ? "bg-warning" : "bg-ink-subtle"}`}
              aria-hidden="true"
            />
            {availabilityLabel}
          </Badge>
          <Badge
            variant={meetsDeliveryTarget ? "primary" : hasEta ? "warning" : "neutral"}
            className="shadow-sm"
          >
            {meetsDeliveryTarget
              ? `Within ${TARGET_DELIVERY_MINUTES} min`
              : vendor.etaMinutesMin !== undefined && vendor.etaMinutesMax !== undefined
                ? formatDeliveryEta(vendor.etaMinutesMin, vendor.etaMinutesMax)
                : "Set location for ETA"}
          </Badge>
        </div>
        {vendor.isExpress && (
          <Badge
            variant="accent"
            className="absolute bottom-3 left-3 bg-surface/95 text-ink shadow-sm"
          >
            QuickBasket Express
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary-ink">
              {CATEGORY_LABELS[vendor.category]}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink">
              {vendor.name}
            </h3>
          </div>
          {vendor.rating !== undefined && vendor.rating > 0 && (
            <span className="shrink-0 rounded-lg bg-warning-soft/70 px-2 py-1 text-sm font-bold text-ink tabular-nums">
              ★ {vendor.rating.toFixed(1)}
            </span>
          )}
        </div>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-ink-muted">
          {vendor.tagline}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-border/70 py-3 text-xs font-medium text-ink-subtle">
          {vendor.distanceKm !== undefined && (
            <span className="inline-flex items-center gap-1.5">
              <span className="text-primary" aria-hidden="true">⌖</span>
              {formatDistanceKm(vendor.distanceKm)} away
            </span>
          )}
          {vendor.reviewCount !== undefined && vendor.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="text-primary" aria-hidden="true">★</span>
              {vendor.reviewCount} reviews
            </span>
          )}
          {vendor.minimumOrderCents > 0 && (
            <span>
              Min. {formatCurrency(vendor.minimumOrderCents)}
            </span>
          )}
        </div>

        {!meetsDeliveryTarget && isAvailable && (
          <p className="mt-2 text-xs font-medium text-warning">
            Delivery is outside the {TARGET_DELIVERY_MINUTES}-minute target
          </p>
        )}

        <Link
          href={ROUTES.storeDetail(vendor.slug)}
          className="mt-auto inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          View Shop
        </Link>
      </div>
    </Card>
  );
}
