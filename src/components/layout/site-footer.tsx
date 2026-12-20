import Link from "next/link";
import { BRAND, ROUTES } from "@/constants";
import { Container } from "@/components/layout/container";

const FOOTER_COLUMNS = [
  {
    title: "Shop Local",
    links: [
      { label: "Set Delivery Block", href: "#location-finder" },
      { label: "Nearby Shops", href: "#nearby-shops" },
      { label: "Search Groceries", href: "#search-groceries" },
      { label: "Local Favorites", href: "#featured-products" },
    ],
  },
  {
    title: "Market Aisles",
    links: [
      { label: "Fresh Vegetables", href: "#categories" },
      { label: "Rice & Grains", href: "#categories" },
      { label: "Eggs & Dairy", href: "#categories" },
      { label: "Fish & Meat", href: "#categories" },
    ],
  },
  {
    title: "Why QuickBasket",
    links: [
      { label: "How It Works", href: "#how-it-works" },
      { label: "Store Shelf Pricing", href: "#why-quickbasket" },
      { label: "Local Delivery", href: "#delivery-benefits" },
      { label: "Bangladeshi Grocery Shops", href: "#why-quickbasket" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="py-12 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Link
              href={ROUTES.home}
              className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-canvas">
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
              <span className="font-display text-lg font-bold text-ink">
                {BRAND.name}
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
              {BRAND.tagline}. Shop rice, lentils, vegetables, fish and daily
              essentials from trusted neighborhood stores across Bangladesh.
            </p>

            <div className="flex flex-wrap gap-2 text-xs font-medium text-primary-ink">
              <span className="rounded-full bg-primary-soft px-3 py-1">
                Daily store-picked freshness
              </span>
              <span className="rounded-full bg-accent-soft px-3 py-1 text-accent-ink">
                25–55 min local delivery
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="space-y-3">
                <h2 className="font-display text-sm font-semibold text-ink">
                  {column.title}
                </h2>
                <ul className="space-y-2.5 text-sm text-ink-muted">
                  {column.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={`${ROUTES.home}${item.href}`}
                        className="transition-colors hover:text-primary-ink"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {BRAND.name}. Hyperlocal multi-vendor grocery marketplace.
          </p>
          <p>
            Local shopkeepers and familiar groceries, delivered to your door.
          </p>
        </div>
      </Container>
    </footer>
  );
}
