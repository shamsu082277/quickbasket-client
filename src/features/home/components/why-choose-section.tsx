import { Badge, Card, Container, Section } from "@/components";

const PILLARS = [
  {
    eyebrow: "Fresher Harvest",
    title: "Real neighborhood shelves, never dark warehouses",
    description:
      "Your produce isn’t sitting under fluorescent lights in a regional depot. It comes straight from local grocers that restock every morning.",
  },
  {
    eyebrow: "Transparent Value",
    title: "In-store shelf prices with clear delivery fees",
    description:
      "Pay the same price posted on the neighborhood shop’s chalkboard, with upfront free-delivery thresholds per store.",
  },
  {
    eyebrow: "Multi-Shop Ease",
    title: "Butcher, bakery, and produce in one order",
    description:
      "Skip placing three separate orders or driving across town. Combine specialty neighborhood counters in a single shared basket.",
  },
  {
    eyebrow: "Community First",
    title: "Every basket supports independent merchants",
    description:
      "QuickBasket partners directly with family-owned markets, urban farms, and neighborhood bakeries so local food culture thrives.",
  },
] as const;

export function WhyChooseSection() {
  return (
    <Section id="why-quickbasket" spacing="lg">
      <Container className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <Badge variant="accent" size="sm">
            Why Choose QuickBasket
          </Badge>
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Built for neighborhood grocers, designed for weekly cooking
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
            Generic delivery apps treat groceries like boxed parcels. We build
            around local freshness, fair store pricing, and hyperlocal speed.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <Card
              key={pillar.title}
              variant="default"
              padding="md"
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary-ink">
                  {pillar.eyebrow}
                </span>
                <h3 className="font-display text-base font-bold leading-snug text-ink">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {pillar.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  );
}
