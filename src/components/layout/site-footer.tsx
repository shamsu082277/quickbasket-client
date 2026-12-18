import { BRAND } from "@/constants";
import { Container } from "@/components/layout/container";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-display text-base font-bold text-ink">
            {BRAND.name}
          </p>
          <p className="max-w-md text-sm text-ink-muted">
            {BRAND.tagline}. Connecting neighborhood farms, bakeries, and
            specialty grocers to your doorstep.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-subtle">
          <span>Multi-Vendor Checkout Ready</span>
          <span aria-hidden="true">•</span>
          <span>Cold-Chain Local Delivery</span>
          <span aria-hidden="true">•</span>
          <span>Foundation Architecture v0.1</span>
        </div>
      </Container>
    </footer>
  );
}
