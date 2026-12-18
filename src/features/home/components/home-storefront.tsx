"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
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
  LocationConfirmationCard,
  LocationModal,
  LocationSelector,
  useDeliveryLocation,
} from "@/features/location";
import {
  DEFAULT_DISCOVERY_RADIUS_KM,
  getNearbyShops,
  TARGET_DELIVERY_MINUTES,
  VendorCard,
} from "@/features/vendors";
import type { Category, Product, Vendor } from "@/types";
import { DeliveryBenefitsSection } from "./delivery-benefits-section";
import { HowItWorksSection } from "./how-it-works-section";
import { WhyChooseSection } from "./why-choose-section";

export interface HomeStorefrontProps {
  categories: Category[];
  vendors: Vendor[];
  products: Product[];
}

export function HomeStorefront({
  categories,
  vendors,
  products,
}: HomeStorefrontProps) {
  const {
    selectedLocation,
    hasCustomLocation,
    openLocationModal,
    updateStreetDetails,
  } = useDeliveryLocation();

  const [isChangingInline, setIsChangingInline] = useState(false);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<
    string | null
  >(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const eligibleVendors = useMemo(() => {
    if (!selectedLocation.serviceable || !selectedLocation.zone) {
      return [];
    }
    const zoneId = selectedLocation.zone.id;
    return vendors.filter((vendor) => vendor.eligibleZoneIds.includes(zoneId));
  }, [selectedLocation.serviceable, selectedLocation.zone, vendors]);

  const nearbyShops = useMemo(
    () => getNearbyShops(vendors, selectedLocation),
    [vendors, selectedLocation],
  );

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

  const showInlineSelector = !hasCustomLocation || isChangingInline;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader basketCount={basketCount} />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <Section
          spacing="lg"
          className="overflow-hidden border-b border-border/70 bg-gradient-to-br from-primary-soft/80 via-canvas to-accent-soft/35"
        >
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div className="relative z-10 space-y-6">
                <div className="space-y-3">
                  <h1 className="max-w-2xl font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
                    Fresh Groceries.
                    <span className="mt-1 block text-primary">
                      Right Around the Corner.
                    </span>
                  </h1>
                  <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                    Discover nearby grocery shops and get your everyday
                    essentials delivered right to your doorstep.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="#featured-products"
                    className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-base font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                  >
                    Start Shopping
                  </Link>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={openLocationModal}
                  >
                    Choose Your Location
                  </Button>
                </div>

              </div>

              <div className="relative mx-auto w-full max-w-2xl lg:max-w-none">
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-transparent to-accent/20 blur-2xl"
                />
                <div className="relative h-[22rem] overflow-hidden rounded-[2rem] border-4 border-white/80 bg-surface shadow-elevated sm:h-[28rem] lg:h-[34rem]">
                  <Image
                    src="/images/banners/hero-grocery-basket.jpg"
                    alt="A colorful basket filled with fresh red and green peppers"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-3.5 shadow-elevated backdrop-blur-sm sm:bottom-6 sm:left-6 sm:p-4">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-ink"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d="M3 10h18l-1.5 10h-15L3 10Z" />
                        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                      </svg>
                    </span>
                    <span>
                      <span className="block font-display text-sm font-bold text-ink">
                        Your neighborhood, freshly stocked
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-muted">
                        Shop local favorites in one place
                      </span>
                    </span>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -right-3 -top-3 h-16 w-16 rounded-full border-[10px] border-accent-soft/80 sm:-right-5 sm:-top-5 sm:h-20 sm:w-20"
                />
              </div>
            </div>
          </Container>
        </Section>

        {/* 2. Full-width Delivery Location Selection */}
        <Section
          spacing="md"
          className="border-b border-border/70 bg-surface-muted/45"
        >
          <Container className="space-y-5">
            <div className="space-y-2">
              <DeliveryZonePill
                zoneLabel={
                  selectedLocation.serviceable
                    ? `${selectedLocation.localityName} • ${selectedLocation.zone?.etaWindow ?? ""}`
                    : `${selectedLocation.localityName} • Outside current radius`
                }
              />
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Choose your delivery location
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                Set your address to see the neighborhood shops and delivery
                options available near you.
              </p>
            </div>

            {hasCustomLocation && !isChangingInline ? (
              <LocationConfirmationCard
                location={selectedLocation}
                eligibleShopCount={eligibleVendors.length}
                onChangeLocation={() => setIsChangingInline(true)}
                onUpdateStreetDetails={updateStreetDetails}
              />
            ) : (
              <div className="space-y-3">
                {hasCustomLocation && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-ink-muted">
                      Updating delivery location
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsChangingInline(false)}
                    >
                      Keep current location
                    </Button>
                  </div>
                )}

                <LocationSelector
                  onResolved={() => setIsChangingInline(false)}
                />
              </div>
            )}

            {showInlineSelector && hasCustomLocation && (
              <LocationConfirmationCard
                location={selectedLocation}
                eligibleShopCount={eligibleVendors.length}
                onUpdateStreetDetails={updateStreetDetails}
                compact
              />
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-ink-subtle">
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
          </Container>
        </Section>

        {/* 3. Search Grocery Products */}
        <ProductSearchSection
          products={products}
          quantities={quantities}
          onUpdateQuantity={handleUpdateQuantity}
        />

        {/* 4. Nearby Shops */}
        <Section id="nearby-shops" spacing="md">
          <Container className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={nearbyShops.length > 0 ? "primary" : "warning"}
                    size="sm"
                  >
                    {nearbyShops.filter((shop) => shop.meetsDeliveryTarget).length}{" "}
                    within {TARGET_DELIVERY_MINUTES} min
                  </Badge>
                  <span className="text-xs font-medium text-ink-subtle">
                    to {selectedLocation.displayAddress}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  Find your neighborhood shops
                </h2>
                <p className="text-sm text-ink-muted">
                  {nearbyShops.length > 0
                    ? `Browse shops within ${DEFAULT_DISCOVERY_RADIUS_KM} km. The closest stores meeting our ${TARGET_DELIVERY_MINUTES}-minute delivery target appear first.`
                    : `No nearby shops found within ${DEFAULT_DISCOVERY_RADIUS_KM} km for this delivery location. Try another area to discover local stores.`}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={openLocationModal}
                className="shrink-0 self-start sm:self-auto"
              >
                Change delivery location
              </Button>
            </div>

            {nearbyShops.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {nearbyShops.map(({ vendor, meetsDeliveryTarget }) => (
                  <VendorCard
                    key={vendor.id}
                    vendor={vendor}
                    meetsDeliveryTarget={meetsDeliveryTarget}
                  />
                ))}
              </div>
            ) : (
              <Card
                variant="muted"
                padding="lg"
                className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-ink">
                    No nearby shops in your delivery area yet
                  </h3>
                  <p className="max-w-xl text-sm text-ink-muted">
                    QuickBasket is growing its local network. Choose a different
                    delivery location to check for shops within the{" "}
                    {DEFAULT_DISCOVERY_RADIUS_KM} km discovery radius.
                  </p>
                </div>
                <Button variant="primary" onClick={openLocationModal}>
                  Choose another area
                </Button>
              </Card>
            )}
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

      <LocationModal eligibleShopCount={eligibleVendors.length} />
    </div>
  );
}
