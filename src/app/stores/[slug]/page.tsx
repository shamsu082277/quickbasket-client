import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { getProductsByVendor, getVendorBySlug } from "@/services";
import { formatCurrency, formatDeliveryEta, formatDistanceKm } from "@/lib";
import { TARGET_DELIVERY_MINUTES } from "@/features/vendors";

export default async function ShopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);

  if (!vendor) {
    notFound();
  }

  const products = await getProductsByVendor(vendor.id);
  const meetsDeliveryTarget =
    vendor.status !== "closed" &&
    vendor.etaMinutesMax <= TARGET_DELIVERY_MINUTES;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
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
                    {vendor.status === "closed"
                      ? "Closed"
                      : vendor.status === "closing-soon"
                        ? `Closing ${vendor.openUntil}`
                        : "Open now"}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-3 px-5 py-4 text-sm text-ink-muted sm:px-7">
                <span>★ {vendor.rating.toFixed(1)} ({vendor.reviewCount} reviews)</span>
                <span>{formatDistanceKm(vendor.distanceKm)} away</span>
                <span>
                  {formatDeliveryEta(vendor.etaMinutesMin, vendor.etaMinutesMax)} delivery
                </span>
                <span>Minimum order {formatCurrency(vendor.minimumOrderCents)}</span>
                <Badge variant={meetsDeliveryTarget ? "primary" : "warning"}>
                  {meetsDeliveryTarget
                    ? `Meets ${TARGET_DELIVERY_MINUTES}-minute target`
                    : `Outside ${TARGET_DELIVERY_MINUTES}-minute target`}
                </Badge>
              </div>
            </Card>
          </Container>
        </Section>

        <Section spacing="md" className="border-t border-border/70 bg-surface-muted/45">
          <Container className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                From this shop
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Fresh local picks from {vendor.name}.
              </p>
            </div>

            {products.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <Card
                    key={product.id}
                    variant="interactive"
                    padding="sm"
                    className="flex items-center gap-4"
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-semibold text-ink">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-ink-subtle">
                        {product.unitLabel}
                      </p>
                      <p className="mt-2 font-display font-bold text-primary-ink">
                        {formatCurrency(product.priceCents)}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card variant="muted" padding="lg">
                <p className="text-sm text-ink-muted">
                  This shop has no products listed just yet.
                </p>
              </Card>
            )}
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
