"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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
  TARGET_DELIVERY_MINUTES,
  VendorCard,
} from "@/features/vendors";
import type { Category, Product, Vendor } from "@/types";
import { GROCERY_IMAGES } from "@/data/images";
import {
  getCategories,
  getFeaturedProductPage,
  getNearbyVendors,
} from "@/services";
import { DeliveryBenefitsSection } from "./delivery-benefits-section";
import { HowItWorksSection } from "./how-it-works-section";
import { WhyChooseSection } from "./why-choose-section";
import { GroceryAssistant } from "./grocery-assistant";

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
    savedAddresses,
    selectSavedAddress,
    openLocationModal,
    updateStreetDetails,
  } = useDeliveryLocation();

  const [isChangingInline, setIsChangingInline] = useState(false);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<
    string | null
  >(null);
  const [liveCategories, setLiveCategories] = useState(categories);
  const [liveProducts, setLiveProducts] = useState(products);
  const [productPage, setProductPage] = useState(1);
  const [productSort, setProductSort] = useState<"recommended" | "newest" | "price_asc" | "price_desc" | "name_asc" | "name_desc" | "popularity">("recommended");
  const [productPagination, setProductPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: products.length,
    limit: 9,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [nearbyVendors, setNearbyVendors] = useState(vendors);
  const [shopsLoading, setShopsLoading] = useState(false);
  const [shopsError, setShopsError] = useState("");

  useEffect(() => {
    let active = true;
    getCategories()
      .then((nextCategories) => {
        if (active) {
          setLiveCategories(nextCategories);
          setCatalogError("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLiveCategories([]);
          setLiveProducts([]);
          setCatalogError(
            error instanceof Error ? error.message : "The catalogue could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categories, products]);

  useEffect(() => {
    let active = true;
    setCatalogLoading(true);
    setCatalogError("");
    const categoryId = selectedCategorySlug
      ? liveCategories.find((category) => category.slug === selectedCategorySlug)?.id
      : undefined;
    getFeaturedProductPage(productPage, 9, categoryId, productSort)
      .then((result) => {
        if (!active) return;
        setLiveProducts(result.products);
        setProductPagination(result.pagination);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLiveProducts([]);
        setCatalogError(error instanceof Error ? error.message : "The catalogue could not be loaded.");
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => {
      active = false;
    };
  }, [liveCategories, productPage, productSort, selectedCategorySlug]);

  useEffect(() => {
    const coordinates = selectedLocation.coordinates ?? selectedLocation.zone?.coordinates;
    if (!coordinates) {
      setNearbyVendors([]);
      return;
    }

    let active = true;
    setShopsLoading(true);
    setShopsError("");
    getNearbyVendors({
      latitude: coordinates.lat,
      longitude: coordinates.lng,
      radiusKm: DEFAULT_DISCOVERY_RADIUS_KM,
    })
      .then((shops) => {
        if (active) setNearbyVendors(shops);
      })
      .catch((error: unknown) => {
        if (active) {
          setNearbyVendors([]);
          setShopsError(
            error instanceof Error
              ? error.message
              : "Nearby shops could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setShopsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    selectedLocation.coordinates?.lat,
    selectedLocation.coordinates?.lng,
    selectedLocation.zone?.coordinates.lat,
    selectedLocation.zone?.coordinates.lng,
  ]);

  const eligibleVendors = useMemo(
    () => nearbyVendors.filter((vendor) => vendor.meetsDeliveryTarget),
    [nearbyVendors],
  );

  const nearbyShops = useMemo(
    () =>
      nearbyVendors.map((vendor) => ({
        vendor,
        meetsDeliveryTarget: Boolean(vendor.meetsDeliveryTarget),
      })),
    [nearbyVendors],
  );

  const visibleProducts = useMemo(
    () =>
      selectedCategorySlug
        ? liveProducts.filter(
            (product) => product.categorySlug === selectedCategorySlug,
          )
        : liveProducts,
    [liveProducts, selectedCategorySlug],
  );

  const showInlineSelector = !hasCustomLocation || isChangingInline;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <Section
          spacing="lg"
          className="overflow-hidden border-b border-border/70 bg-surface-muted/40"
        >
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div className="relative z-10 space-y-6">
                <div className="space-y-3">
                  <h1 className="max-w-2xl font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
                    Fresh groceries.
                    <span className="mt-1 block text-primary">
                      From your local bazar.
                    </span>
                  </h1>
                  <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                    Shop rice, lentils, fresh fish and vegetables from trusted
                    neighborhood stores across Bangladesh.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="#featured-products"
                    className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-base font-semibold text-canvas shadow-card transition-all hover:-translate-y-0.5 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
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
                <div className="relative h-[22rem] overflow-hidden rounded-[2rem] border-4 border-border bg-surface shadow-elevated sm:h-[28rem] lg:h-[34rem]">
                  <Image
                    src={GROCERY_IMAGES.vegetables}
                    alt="Fresh vegetables displayed at a local grocery market"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl border border-border bg-surface/95 p-3.5 shadow-elevated backdrop-blur-sm sm:bottom-6 sm:left-6 sm:p-4">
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

            {savedAddresses.length > 0 && (
              <div className="max-w-md">
                <label htmlFor="saved-delivery-address" className="mb-1.5 block text-sm font-medium text-ink">
                  Use a saved address
                </label>
                <select
                  id="saved-delivery-address"
                  value=""
                  onChange={(event) => {
                    if (event.target.value) selectSavedAddress(event.target.value);
                  }}
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
                >
                  <option value="">Choose an address</option>
                  {savedAddresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.label} · {address.streetAddress}, {address.locality}
                    </option>
                  ))}
                </select>
              </div>
            )}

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
        <ProductSearchSection />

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

            {shopsLoading ? (
              <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="h-72 animate-pulse rounded-2xl bg-surface-muted" />
                ))}
                <span className="sr-only">Loading nearby shops</span>
              </div>
            ) : shopsError ? (
              <Card variant="muted" role="alert" className="text-sm text-danger">
                Nearby shops could not be loaded: {shopsError}
              </Card>
            ) : nearbyShops.length > 0 ? (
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

        {/* 5. All Grocery Products */}
        <Section id="featured-products" spacing="md">
          <Container className="space-y-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  All Products
                </h2>
                <p className="text-sm text-ink-muted">
                  Fresh neighborhood picks, ready for your basket.
                </p>
              </div>

              <nav
                id="categories"
                aria-label="Filter products by category"
                className="flex max-w-full gap-1.5 overflow-x-auto pb-1 lg:max-w-[70%]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategorySlug(null);
                    setProductPage(1);
                  }}
                  aria-pressed={selectedCategorySlug === null}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedCategorySlug === null
                      ? "bg-primary text-canvas"
                      : "border border-border bg-surface text-ink-muted hover:border-primary/40 hover:text-ink"
                  }`}
                >
                  All
                </button>
                {liveCategories.map((category) => {
                  const isActive = selectedCategorySlug === category.slug;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategorySlug(category.slug);
                        setProductPage(1);
                      }}
                      aria-pressed={isActive}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-primary text-canvas"
                          : "border border-border bg-surface text-ink-muted hover:border-primary/40 hover:text-ink"
                      }`}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-muted">
                {productPagination.totalProducts} live products
              </p>
              <label className="flex items-center gap-2 text-sm text-ink-muted">
                Sort by
                <select
                  value={productSort}
                  onChange={(event) => {
                    setProductSort(event.currentTarget.value as typeof productSort);
                    setProductPage(1);
                  }}
                  className="h-10 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                >
                  <option value="recommended">Recommended</option>
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                  <option value="popularity">Popularity</option>
                </select>
              </label>
            </div>

            {catalogError ? (
              <Card variant="muted" role="alert" className="text-sm text-danger">
                The live catalogue is unavailable: {catalogError}
              </Card>
            ) : catalogLoading ? (
              <div role="status" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="h-72 animate-pulse rounded-2xl bg-surface-muted" />
                ))}
                <span className="sr-only">Loading products</span>
              </div>
            ) : visibleProducts.length ? (
            <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={
                    liveCategories.find(
                      (category) => category.slug === product.categorySlug,
                    )?.name
                  }
                />
              ))}
            </div>
            {productPagination.totalPages > 1 && (
              <nav aria-label="Product pagination" className="flex flex-wrap items-center justify-center gap-2">
                <Button variant="outline" size="sm" disabled={!productPagination.hasPreviousPage} onClick={() => setProductPage((page) => Math.max(1, page - 1))}>
                  Previous
                </Button>
                {Array.from({ length: productPagination.totalPages }, (_, index) => index + 1)
                  .filter((page) => page === 1 || page === productPagination.totalPages || Math.abs(page - productPage) <= 1)
                  .map((page) => (
                    <button
                      key={page}
                      type="button"
                      aria-current={page === productPage ? "page" : undefined}
                      onClick={() => setProductPage(page)}
                      className={`h-9 min-w-9 rounded-lg border px-2 text-sm font-semibold ${
                        page === productPage ? "border-primary bg-primary text-canvas" : "border-border bg-surface text-ink hover:border-primary/40"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                <Button variant="outline" size="sm" disabled={!productPagination.hasNextPage} onClick={() => setProductPage((page) => page + 1)}>
                  Next
                </Button>
                <span className="basis-full text-center text-xs text-ink-subtle">
                  Page {productPagination.currentPage} of {productPagination.totalPages}
                </span>
              </nav>
            )}
            </>
            ) : (
              <Card variant="muted" role="status" className="text-sm text-ink-muted">
                No available products match this category yet.
              </Card>
            )}
          </Container>
        </Section>

        <GroceryAssistant />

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
