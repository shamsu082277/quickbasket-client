import { Badge, Card, Container, Section } from "@/components";

const STEPS = [
  {
    step: "01",
    title: "Pin your neighborhood block",
    description:
      "Enter your street address or postal code to unlock independent grocers, bakeries, and farm stands delivering within your local radius.",
    highlight: "Instant zone eligibility",
  },
  {
    step: "02",
    title: "Fill one multi-shop basket",
    description:
      "Mix organic greens from the corner market with warm sourdough from the bakery and glass-bottle milk from the creamery—in a single checkout.",
    highlight: "Unified local checkout",
  },
  {
    step: "03",
    title: "Picked fresh & delivered fast",
    description:
      "Trained neighborhood pickers select items right off local store shelves and pack them in insulated totes straight to your doorstep.",
    highlight: "15–40 min delivery windows",
  },
] as const;

export function HowItWorksSection() {
  return (
    <Section
      id="how-it-works"
      spacing="lg"
      className="border-y border-border/70 bg-surface"
    >
      <Container className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl space-y-2">
            <Badge variant="primary" size="sm">
              How QuickBasket Works
            </Badge>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              From your block&apos;s best shelves to your kitchen table
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            No distant fulfillment warehouses. Every order is hand-picked from
            real neighborhood stores just blocks away.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((item) => (
            <Card
              key={item.step}
              variant="muted"
              padding="lg"
              className="flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white font-mono">
                    {item.step}
                  </span>
                  <Badge variant="outline" size="sm">
                    {item.highlight}
                  </Badge>
                </div>
                <h3 className="font-display text-lg font-bold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  );
}
