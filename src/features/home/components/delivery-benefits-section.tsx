import { Container, Section } from "@/components";

const SERVICE_BENEFITS = [
  {
    title: "Express or scheduled windows",
    detail:
      "Need dinner herbs in 20 minutes or Saturday morning groceries at 8:00 AM? Pick express dispatch or a 1-hour doorstep slot.",
    metric: "15–40 min express",
  },
  {
    title: "Insulated cold-chain packing",
    detail:
      "Dairy, seafood, and chilled greens travel in temperature-controlled bags separated from warm bakery loaves.",
    metric: "Chilled & crisp",
  },
  {
    title: "Live substitution approval",
    detail:
      "If a seasonal item sells out, your store picker sends an instant photo alternative so you stay in full control.",
    metric: "1-tap picker chat",
  },
  {
    title: "Returnable glass & low-waste",
    detail:
      "Leave rinsed milk bottles and farm crates at your door for your next courier pickup with participating local creameries.",
    metric: "Zero-waste loop",
  },
] as const;

export function DeliveryBenefitsSection() {
  return (
    <Section id="delivery-benefits" spacing="md" className="pb-14 sm:pb-20">
      <Container>
        <div className="overflow-hidden rounded-3xl bg-primary px-6 py-10 text-white shadow-elevated sm:px-10 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-white">
                Delivery Convenience & Care
              </span>
              <h2 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                Thoughtful local delivery built around perishables
              </h2>
              <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                Fresh fish, ripe berries, and warm crusty bread deserve more
                than a rattled cardboard box. Every QuickBasket drop-off is
                routed directly within your neighborhood.
              </p>

              <div className="pt-2">
                <a
                  href="#location-finder"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                >
                  Check delivery times on your block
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
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {SERVICE_BENEFITS.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs"
                >
                  <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {benefit.metric}
                  </span>
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                    {benefit.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
