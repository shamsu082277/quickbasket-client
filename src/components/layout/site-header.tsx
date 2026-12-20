"use client";

import Link from "next/link";
import { BRAND, ROUTES } from "@/constants";
import { Container } from "@/components/layout/container";
import { useAuth } from "@/features/auth/context/auth-provider";
import { useCart } from "@/features/cart/context/cart-provider";
import { useDeliveryLocation } from "@/features/location";
import { ThemeToggle } from "@/features/theme/theme-toggle";

export function SiteHeader() {
  const { selectedLocation, openLocationModal } = useDeliveryLocation();
  const { user } = useAuth();
  const { itemCount } = useCart();

  const compactLocationLabel = selectedLocation.serviceable
    ? `${selectedLocation.localityName} • ${selectedLocation.zone?.etaWindow ?? ""}`
    : `${selectedLocation.localityName} • No service`;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/92 backdrop-blur-md">
      <Container className="flex items-center justify-between gap-3 py-3 sm:gap-5">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link
            href={ROUTES.home}
            className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-canvas shadow-xs">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M5 10h14l-1.5 9h-11Z" />
                <path d="M9 10V7a3 3 0 0 1 6 0v3" />
                <path d="M12 13v3" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                {BRAND.name}
              </span>
              <span className="hidden text-[11px] font-medium text-ink-subtle sm:block">
                Neighborhood Grocers
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={openLocationModal}
            aria-label="Change delivery location"
            className="hidden min-w-0 max-w-xs items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-ink md:inline-flex cursor-pointer"
          >
            <span
              className={
                selectedLocation.serviceable
                  ? "h-2 w-2 shrink-0 rounded-full bg-primary"
                  : "h-2 w-2 shrink-0 rounded-full bg-warning"
              }
              aria-hidden="true"
            />
            <span className="truncate">{compactLocationLabel}</span>
            <span className="shrink-0 text-[11px] font-semibold text-primary-ink">
              Change
            </span>
          </button>
        </div>

        <nav
          aria-label="Homepage sections"
          className="hidden items-center gap-6 text-sm font-medium text-ink-muted lg:flex"
        >
          <Link
            href={`${ROUTES.home}#nearby-shops`}
            className="transition-colors hover:text-primary-ink"
          >
            Nearby Shops
          </Link>
          <Link
            href={`${ROUTES.home}#categories`}
            className="transition-colors hover:text-primary-ink"
          >
            Categories
          </Link>
          <Link
            href={`${ROUTES.home}#featured-products`}
            className="transition-colors hover:text-primary-ink"
          >
            Fresh Shelf
          </Link>
          <Link
            href={`${ROUTES.home}#how-it-works`}
            className="transition-colors hover:text-primary-ink"
          >
            How It Works
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openLocationModal}
            aria-label="Select or change delivery location"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-ink md:hidden cursor-pointer"
          >
            <span
              className={
                selectedLocation.serviceable
                  ? "h-2 w-2 rounded-full bg-primary"
                  : "h-2 w-2 rounded-full bg-warning"
              }
              aria-hidden="true"
            />
            <span className="hidden max-w-24 truncate sm:inline">
              {selectedLocation.localityName}
            </span>
          </button>

          <ThemeToggle />

          <Link
            href={user ? ROUTES.dashboard : ROUTES.login}
            className="hidden h-9 items-center rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-primary-soft/40 sm:inline-flex"
          >
            {user ? "Dashboard" : "Sign in"}
          </Link>
          <Link
            href={ROUTES.cart}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-canvas shadow-xs transition-colors hover:bg-primary-hover"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M6 7h12l-1 12H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span className="tabular-nums">Basket ({itemCount})</span>
          </Link>
        </div>
      </Container>
    </header>
  );
}
