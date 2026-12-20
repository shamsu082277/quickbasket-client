import { Container, Section } from "@/components";

const SERVICE_BENEFITS = [
  {
    title: "Express or scheduled windows",
    detail:
      "Need vegetables for dinner or groceries for the week? Choose quick delivery or a convenient delivery window.",
    metric: "25–55 min delivery",
  },
  {
    title: "Insulated cold-chain packing",
    detail:
      "Fresh fish, dairy and vegetables are packed carefully for the journey to your home.",
    metric: "Packed with care",
  },
  {
    title: "Live substitution approval",
    detail:
      "If a grocery item is unavailable, your shop can suggest a suitable alternative.",
    metric: "Your choice",
  },
  {
    title: "Returnable glass & low-waste",
    detail:
      "Choose reusable bags and support neighborhood stores whenever they are available.",
    metric: "Shop local",
  },
] as const;

export function DeliveryBenefitsSection() {
  return (
    <Section id="delivery-benefits" spacing="md" className="pb-14 sm:pb-20">
      <Container>
        <div className="overflow-hidden rounded-3xl bg-ink px-6 py-10 text-canvas shadow-elevated sm:px-10 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-canvas/15 px-3 py-1 text-xs font-semibold tracking-wide text-canvas">
                Delivery Convenience & Care
              </span>
              <h2 className="font-display text-2xl font-bold leading-tight text-canvas sm:text-3xl">
                Groceries from your neighborhood, delivered with care
              </h2>
              <p className="text-sm leading-relaxed text-canvas/85 sm:text-base">
                From fresh fish and vegetables to rice and everyday essentials,
                QuickBasket connects you with trusted shops close to home.
              </p>

              <div className="pt-2">
                <a
                  href="#location-finder"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-canvas shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canvas focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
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
                  className="rounded-2xl border border-canvas/15 bg-canvas/10 p-5 backdrop-blur-xs"
                >
                  <span className="inline-block rounded-full bg-canvas/15 px-2.5 py-0.5 text-[11px] font-semibold text-canvas">
                    {benefit.metric}
                  </span>
                  <h3 className="mt-3 font-display text-base font-bold text-canvas">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-canvas/80">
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
