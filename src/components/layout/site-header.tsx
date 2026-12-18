import Link from "next/link";
import { BRAND, ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Container } from "@/components/layout/container";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/92 backdrop-blur-md">
      <Container className="flex flex-wrap items-center justify-between gap-3 py-3.5 sm:flex-nowrap sm:gap-5">
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href={ROUTES.home}
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                Hyperlocal Market
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted md:inline-flex">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            <span>{BRAND.defaultLocationLabel}</span>
          </div>
        </div>

        <div className="order-3 w-full sm:order-2 sm:max-w-md sm:flex-1">
          <Input
            type="search"
            inputSize="sm"
            aria-label="Search groceries or local stores"
            placeholder="Search produce, sourdough, milk, or stores..."
            leftElement={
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
            }
          />
        </div>

        <nav
          aria-label="Primary actions"
          className="order-2 flex items-center gap-2 sm:order-3"
        >
          <Button variant="ghost" size="sm" className="hidden lg:inline-flex">
            Stores
          </Button>
          <Button variant="outline" size="sm">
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
            <span className="tabular-nums">Basket (0)</span>
          </Button>
        </nav>
      </Container>
    </header>
  );
}
