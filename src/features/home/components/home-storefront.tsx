"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Container,
  Section,
  SiteFooter,
  SiteHeader,
} from "@/components";
import {
  CategoryGrid,
  ProductCard,
  ProductSearchSection,
} from "@/features/catalog";
import {
  DeliveryZonePill,
  LocationSelectorForm,
} from "@/features/location";
import { VendorCard } from "@/features/vendors";
import type { Category, DeliveryZone, Product, Vendor } from "@/types";
import { DeliveryBenefitsSection } from "./delivery-benefits-section";
import { HowItWorksSection } from "./how-it-works-section";
import { MarketDispatchPreview } from "./market-dispatch-preview";
import { WhyChooseSection } from "./why-choose-section";

export interface HomeStorefrontProps {
  zones: DeliveryZone[];
  categories: Category[];
  vendors: Vendor[];
  products: Product[];
}

export function HomeStorefront({
  zones,
  categories,
  vendors,
  products,
}: HomeStorefrontProps) {
  const [selectedZone, setSelectedZone] = useState<DeliveryZone>(zones[0]);
  const [customAddress, setCustomAddress] = useState<string>(
    `${zones[0].label}, ${zones[0].postalCode}`,
  );
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<
    string | null
  >(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const eligibleVendors = useMemo(() => {
    const filtered = vendors.filter((vendor) =>
      vendor.eligibleZoneIds.includes(selectedZone.id),
    );
    return filtered.length > 0 ? filtered : vendors;
  }, [selectedZone.id, vendors]);

  const featuredProducts = useMemo(() => {
    const baseProducts = products.filter((product) => product.isFeatured);
    const list = baseProducts.length > 0 ? baseProducts : products;
    if (!selectedCategorySlug) {
      return list.slice(0, 8);
    }
    return list.filter(
      (product) => product.categorySlug === selectedCategorySlug,
    );
  }, [products, selectedCategorySlug]);

  const basketCount = useMemo(
    () => Object.values(quantities).reduce((sum, count) => sum + count, 0),
    [quantities],
  );

  function handleSelectZone(zone: DeliveryZone, addressLabel?: string) {
    setSelectedZone(zone);
    setCustomAddress(addressLabel ?? `${zone.label}, ${zone.postalCode}`);
  }

  function handleUpdateQuantity(productId: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[productId] ?? 0) + delta);
      if (next === 0) {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      }
      return { ...prev, [productId]: next };
    });
  }

  const headerLocationLabel = `${selectedZone.label} • ${selectedZone.etaWindow}`;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        locationLabel={headerLocationLabel}
        basketCount={basketCount}
      />

      <main className="flex-1">
        {/* 1. Hero Section + 2. Primary Location Selection Call to Action */}
        <Section
          spacing="md"
          className="border-b border-border/70 bg-gradient-to-b from-primary-soft/50 via-canvas to-canvas"
        >
          <Container>
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-6 lg:col-span-7">
                <DeliveryZonePill
                  zoneLabel={`${selectedZone.label} (${selectedZone.postalCode}) • ${selectedZone.etaWindow}`}
                />

                <div className="space-y-3">
                  <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]">
                    Groceries from the neighborhood shops on your block,
                    delivered fresh.
                  </h1>
                  <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                    Order crisp organic produce, dawn-baked sourdough, creamery
                    dairy, and butcher cuts directly from trusted local stores
                    near you—combined in one single basket.
                  </p>
                </div>

                {/* Primary CTA: Location Selection Flow */}
                <LocationSelectorForm
                  zones={zones}
                  selectedZone={selectedZone}
                  customAddress={customAddress}
                  eligibleShopCount={eligibleVendors.length}
                  onSelectZone={handleSelectZone}
                />

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-subtle">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    In-store shelf prices
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                    Cold-chain insulated totes
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    Multi-shop checkout in 1 order
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <MarketDispatchPreview
                  zone={selectedZone}
                  eligibleVendors={eligibleVendors}
                  highlightProducts={products}
                />
              </div>
            </div>
          </Container>
        </Section>

        {/* 3. Search Grocery Products */}
        <ProductSearchSection
          products={products}
          quantities={quantities}
          onUpdateQuantity={handleUpdateQuantity}
        />

        {/* 4. Nearby Eligible Shops */}
        <Section id="nearby-shops" spacing="md">
          <Container className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary" size="sm">
                    {eligibleVendors.length} shops delivering now
                  </Badge>
                  <span className="text-xs font-medium text-ink-subtle">
                    to {selectedZone.label} ({selectedZone.postalCode})
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  Nearby eligible neighborhood shops
                </h2>
                <p className="text-sm text-ink-muted">
                  {selectedZone.summary}. Pick from any store below for direct
                  local delivery.
                </p>
              </div>

              <a
                href="#location-finder"
                className="inline-flex shrink-0 items-center text-sm font-semibold text-primary-ink hover:underline"
              >
                Change delivery address
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {eligibleVendors.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          </Container>
        </Section>

        {/* 5. Popular Grocery Categories */}
        <Section
          id="categories"
          spacing="md"
          className="border-y border-border/70 bg-surface-muted/45"
        >
          <Container className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  Popular grocery categories
                </h2>
                <p className="text-sm text-ink-muted">
                  Tap an aisle to filter fresh neighborhood picks below.
                </p>
              </div>
              {selectedCategorySlug && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCategorySlug(null)}
                >
                  Show all aisles
                </Button>
              )}
            </div>

            <CategoryGrid
              categories={categories}
              selectedSlug={selectedCategorySlug}
              onSelectCategory={setSelectedCategorySlug}
            />
          </Container>
        </Section>

        {/* 6. Featured Grocery Products */}
        <Section id="featured-products" spacing="md">
          <Container className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  Featured neighborhood picks
                </h2>
                <p className="text-sm text-ink-muted">
                  Today&apos;s freshest produce, loaves, dairy, and pantry
                  staples across local stores.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategorySlug(null)}
                  className={
                    selectedCategorySlug === null
                      ? "rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      : "rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                  }
                >
                  All aisles
                </button>
                {categories.slice(0, 4).map((category) => {
                  const isActive = selectedCategorySlug === category.slug;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategorySlug(isActive ? null : category.slug)
                      }
                      className={
                        isActive
                          ? "rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          : "rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                      }
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantity={quantities[product.id] ?? 0}
                  onUpdateQuantity={handleUpdateQuantity}
                />
              ))}
            </div>
          </Container>
        </Section>

        {/* 7. How QuickBasket Works */}
        <HowItWorksSection />

        {/* 8. Why Choose QuickBasket */}
        <WhyChooseSection />

        {/* 9. Delivery Convenience & Service Benefits */}
        <DeliveryBenefitsSection />
      </main>

      {/* 10. Footer */}
      <SiteFooter />
    </div>
  );
}
