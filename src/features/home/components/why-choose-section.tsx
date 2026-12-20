import { Badge, Card, Container, Section } from "@/components";

const PILLARS = [
  {
    eyebrow: "Fresher Harvest",
    title: "Real neighborhood shelves, never dark warehouses",
    description:
      "Your vegetables and daily groceries come straight from neighborhood bazaars and shops that restock regularly.",
  },
  {
    eyebrow: "Transparent Value",
    title: "In-store shelf prices with clear delivery fees",
    description:
      "See clear Bangladeshi Taka prices and delivery charges before placing your basket.",
  },
  {
    eyebrow: "Multi-Shop Ease",
    title: "Rice, vegetables and fish in one basket",
    description:
      "Combine groceries from nearby shops in one convenient basket instead of making several trips.",
  },
  {
    eyebrow: "Community First",
    title: "Every basket supports independent merchants",
    description:
      "QuickBasket partners with family-run grocery shops and bazaars across Bangladesh.",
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
            Built for local shops and everyday Bangladeshi cooking
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
            Find familiar groceries, fair local prices and nearby shops in one
            simple place.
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
