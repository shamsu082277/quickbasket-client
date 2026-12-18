import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  Input,
  Section,
  SiteFooter,
  SiteHeader,
} from "@/components";
import { CategoryGrid, ProductCard } from "@/features/catalog";
import { DeliveryZonePill } from "@/features/location";
import { VendorCard } from "@/features/vendors";
import { getCategories, getFeaturedProducts, getNearbyVendors } from "@/services";

export default async function HomePage() {
  const [categories, vendors, products] = await Promise.all([
    getCategories(),
    getNearbyVendors(),
    getFeaturedProducts(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Market Hero Shell */}
        <Section
          spacing="md"
          className="border-b border-border/70 bg-gradient-to-b from-primary-soft/55 via-canvas to-canvas"
        >
          <Container>
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <DeliveryZonePill />

                <div className="space-y-3">
                  <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
                    Your neighborhood grocers, packed fresh in one basket.
                  </h1>
                  <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                    Shop organic farm produce, hearth-baked sourdough, creamery
                    dairy, and local butcher cuts directly from independent
                    stores within minutes of your door.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="lg">
                    Browse local stores
                  </Button>
                  <Button variant="outline" size="lg">
                    Explore weekly harvest
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-ink-subtle">
                  <Badge variant="success" size="sm">
                    Cold-chain insulated delivery
                  </Badge>
                  <Badge variant="accent" size="sm">
                    Zero markup on store shelf prices
                  </Badge>
                </div>
              </div>

              <Card
                variant="elevated"
                padding="lg"
                className="lg:col-span-5"
              >
                <CardHeader>
                  <Badge variant="accent" size="sm" className="w-fit">
                    Neighborhood Delivery Check
                  </Badge>
                  <CardTitle className="mt-1 text-xl">
                    Find grocers around your block
                  </CardTitle>
                  <CardDescription>
                    Enter a street address or postal code to preview hyperlocal
                    delivery windows and store coverage.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <Input
                    label="Delivery address or postal code"
                    placeholder="e.g. 412 Greenwood Ave or 98103"
                    hint="Foundational UI preview — multi-vendor routing connects here."
                  />
                  <Button variant="accent" fullWidth>
                    Check local availability
                  </Button>
                </CardContent>
              </Card>
            </div>
          </Container>
        </Section>

        {/* Aisles Preview */}
        <Section spacing="md">
          <Container className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">
                  Shop by market aisle
                </h2>
                <p className="text-sm text-ink-muted">
                  Curated hyperlocal departments across neighborhood vendors.
                </p>
              </div>
              <Badge variant="outline">6 aisles configured</Badge>
            </div>

            <CategoryGrid categories={categories} />
          </Container>
        </Section>

        {/* Nearby Vendors Preview */}
        <Section spacing="sm">
          <Container className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">
                  Nearby neighborhood stores
                </h2>
                <p className="text-sm text-ink-muted">
                  Independent markets, bakeries, and creameries ready for
                  delivery.
                </p>
              </div>
              <Badge variant="primary">{vendors.length} local vendors</Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {vendors.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          </Container>
        </Section>

        {/* Featured Shelf Preview */}
        <Section spacing="md">
          <Container className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">
                  Fresh on the shelf today
                </h2>
                <p className="text-sm text-ink-muted">
                  Sample catalog items wired through typed services and mock
                  data.
                </p>
              </div>
              <Badge variant="neutral">Foundational preview</Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </Container>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
