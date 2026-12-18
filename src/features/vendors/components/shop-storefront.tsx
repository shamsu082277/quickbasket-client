"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { ShopProductCatalog } from "@/features/catalog";
import { ROUTES } from "@/constants";
import { formatCurrency, formatDeliveryEta, formatDistanceKm } from "@/lib";
import type { Category, Product, Vendor } from "@/types";
import { TARGET_DELIVERY_MINUTES } from "../utils/shop-discovery";

export interface ShopStorefrontProps {
  vendor: Vendor;
  categories: Category[];
  products: Product[];
}

export function ShopStorefront({
  vendor,
  categories,
  products,
}: ShopStorefrontProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const basketCount = useMemo(
    () => Object.values(quantities).reduce((total, quantity) => total + quantity, 0),
    [quantities],
  );

  function handleUpdateQuantity(productId: string, delta: number) {
    setQuantities((current) => {
      const nextQuantity = Math.max(0, (current[productId] ?? 0) + delta);
      if (nextQuantity === 0) {
        const updated = { ...current };
        delete updated[productId];
        return updated;
      }
      return { ...current, [productId]: nextQuantity };
    });
  }

  const meetsDeliveryTarget =
    vendor.status !== "closed" &&
    vendor.etaMinutesMax <= TARGET_DELIVERY_MINUTES;
  const availabilityLabel =
    vendor.status === "closed"
      ? "Closed"
      : vendor.status === "closing-soon"
        ? `Closing ${vendor.openUntil}`
        : "Open now";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader basketCount={basketCount} />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <Link
              href="/#nearby-shops"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-ink hover:text-primary"
            >
              <span aria-hidden="true">←</span> Back to nearby shops
            </Link>

            <Card
              variant="elevated"
              padding="none"
              className="overflow-hidden"
            >
              <div className="relative h-56 sm:h-72">
                <Image
                  src={vendor.coverImageUrl}
                  alt={`${vendor.name} shop`}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
                  <div className="max-w-2xl space-y-2 text-white">
                    <p className="text-sm font-semibold text-white/85">
                      {vendor.neighborhood}
                    </p>
                    <h1 className="font-display text-3xl font-bold sm:text-4xl">
                      {vendor.name}
                    </h1>
                    <p className="text-sm text-white/90">{vendor.tagline}</p>
                  </div>
                  <Badge
                    variant={
                      vendor.status === "closed"
                        ? "neutral"
                        : vendor.status === "closing-soon"
                          ? "warning"
                          : "success"
                    }
                    className="bg-white/95"
                  >
                    {availabilityLabel}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-3 px-5 py-4 text-sm text-ink-muted sm:px-7">
                <span>
                  ★ {vendor.rating.toFixed(1)} ({vendor.reviewCount} reviews)
                </span>
                <span>{formatDistanceKm(vendor.distanceKm)} away</span>
                <span>
                  {formatDeliveryEta(
                    vendor.etaMinutesMin,
                    vendor.etaMinutesMax,
                  )}{" "}
                  delivery
                </span>
                <span>
                  Minimum order {formatCurrency(vendor.minimumOrderCents)}
                </span>
                <Badge variant={meetsDeliveryTarget ? "primary" : "warning"}>
                  {meetsDeliveryTarget
                    ? `Meets ${TARGET_DELIVERY_MINUTES}-minute target`
                    : `Outside ${TARGET_DELIVERY_MINUTES}-minute target`}
                </Badge>
              </div>
            </Card>
          </Container>
        </Section>

        <Section
          spacing="md"
          className="border-t border-border/70 bg-surface-muted/45"
        >
          <Container>
            <ShopProductCatalog
              products={products}
              categories={categories}
              quantities={quantities}
              onUpdateQuantity={handleUpdateQuantity}
            />
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
