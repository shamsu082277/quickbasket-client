import Link from "next/link";
import { BRAND, ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

export interface SiteHeaderProps {
  locationLabel?: string;
  basketCount?: number;
}

export function SiteHeader({
  locationLabel = BRAND.defaultLocationLabel,
  basketCount = 0,
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/92 backdrop-blur-md">
      <Container className="flex items-center justify-between gap-3 py-3 sm:gap-5">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link
            href={ROUTES.home}
            className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-xs">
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

          <a
            href="#location-finder"
            className="hidden min-w-0 items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-ink md:inline-flex"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-primary"
              aria-hidden="true"
            />
            <span className="truncate">{locationLabel}</span>
            <span className="text-[11px] font-semibold text-primary-ink">
              Change
            </span>
          </a>
        </div>

        <nav
          aria-label="Homepage sections"
          className="hidden items-center gap-6 text-sm font-medium text-ink-muted lg:flex"
        >
          <a
            href="#nearby-shops"
            className="transition-colors hover:text-primary-ink"
          >
            Nearby Shops
          </a>
          <a
            href="#categories"
            className="transition-colors hover:text-primary-ink"
          >
            Categories
          </a>
          <a
            href="#featured-products"
            className="transition-colors hover:text-primary-ink"
          >
            Fresh Shelf
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-primary-ink"
          >
            How It Works
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#search-groceries"
            aria-label="Jump to grocery search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink-muted transition-colors hover:border-primary/40 hover:text-ink sm:hidden"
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
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </a>
          <Button variant="outline" size="sm" className="hidden sm:inline-flex">
            Sign in
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={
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
            }
          >
            <span className="tabular-nums">Basket ({basketCount})</span>
          </Button>
        </div>
      </Container>
    </header>
  );
}
