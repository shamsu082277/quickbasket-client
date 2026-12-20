"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Button, Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { MOCK_PRODUCTS, MOCK_VENDORS } from "@/data";
import { useCart } from "@/features/cart/context/cart-provider";
import { buildCartSummary } from "@/features/cart/utils/cart-summary";
import { formatCurrency } from "@/lib";

export function CartPageView() {
  const { items, changeQuantity, removeProduct, clearCart } = useCart();
  const [checkoutNotice, setCheckoutNotice] = useState("");

  const summary = useMemo(
    () => buildCartSummary(items, MOCK_VENDORS),
    [items],
  );
  const vendorGroup = summary.vendorGroups[0];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-primary-ink">
                Your neighborhood basket
              </p>
              <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
                Shopping cart
              </h1>
              <p className="text-sm text-ink-muted">
                Your cart can contain products from one shop per order.
              </p>
            </div>

            {items.length > 0 && vendorGroup ? (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="space-y-4">
                  <Card variant="muted" padding="sm" className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink-subtle">
                        Shopping from
                      </p>
                      <p className="truncate font-display font-semibold text-ink">
                        {vendorGroup.vendorName}
                      </p>
                    </div>
                    <Badge variant="primary">One shop</Badge>
                  </Card>

                  {items.map((item) => {
                    const product = MOCK_PRODUCTS.find(
                      (candidate) => candidate.id === item.productId,
                    );
                    const vendor = MOCK_VENDORS.find(
                      (candidate) => candidate.id === item.vendorId,
                    );

                    return (
                      <Card
                        key={item.productId}
                        variant="elevated"
                        padding="sm"
                        className="flex flex-col gap-4 sm:flex-row sm:items-center"
                      >
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
                          {product && (
                            <Image
                              src={product.imageUrl}
                              alt={item.name}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h2 className="font-display font-semibold text-ink">
                            {item.name}
                          </h2>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {vendor?.name ?? vendorGroup.vendorName}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-subtle">
                            {item.unitLabel} · {formatCurrency(item.unitPriceCents)} each
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          {product ? (
                            <div className="inline-flex items-center rounded-lg border border-border bg-surface p-0.5">
                              <button
                                type="button"
                                onClick={() => changeQuantity(product, -1)}
                                aria-label={`Decrease ${item.name} quantity`}
                                className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted"
                              >
                                −
                              </button>
                              <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => changeQuantity(product, 1)}
                                disabled={
                                  !product.inStock ||
                                  (product.stockCount !== undefined &&
                                    item.quantity >= product.stockCount)
                                }
                                aria-label={`Increase ${item.name} quantity`}
                                className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted disabled:opacity-50"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <span className="text-sm">Qty {item.quantity}</span>
                          )}
                          <span className="w-20 text-right font-semibold tabular-nums text-ink">
                            {formatCurrency(
                              item.unitPriceCents * item.quantity,
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeProduct(item.productId)}
                            className="text-xs font-semibold text-danger hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                <Card variant="elevated" className="space-y-4 lg:sticky lg:top-24">
                  <h2 className="font-display text-lg font-bold text-ink">
                    Order summary
                  </h2>
                  <div className="space-y-3 border-b border-border/70 pb-4 text-sm">
                    <div className="flex justify-between gap-3 text-ink-muted">
                      <span>Subtotal</span>
                      <span className="font-medium tabular-nums text-ink">
                        {formatCurrency(summary.subtotalCents)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3 text-ink-muted">
                      <span>Delivery (estimate)</span>
                      <span className="font-medium tabular-nums text-ink">
                        {formatCurrency(summary.deliveryTotalCents)}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-subtle">
                      Delivery is a temporary estimate based on this shop&apos;s
                      mock fee and may be confirmed at checkout.
                    </p>
                  </div>
                  <div className="flex justify-between gap-3 font-display text-base font-bold text-ink">
                    <span>Total</span>
                    <span className="tabular-nums">
                      {formatCurrency(summary.grandTotalCents)}
                    </span>
                  </div>
                  <Button
                    fullWidth
                    size="lg"
                    onClick={() =>
                      setCheckoutNotice(
                        "Checkout is a frontend preview. No order has been placed; your cart remains available in this session.",
                      )
                    }
                  >
                    Continue to checkout
                  </Button>
                  {checkoutNotice && (
                    <p role="status" className="text-xs leading-relaxed text-primary-ink">
                      {checkoutNotice}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={clearCart}
                    className="w-full text-center text-xs font-medium text-ink-subtle hover:text-danger"
                  >
                    Clear cart
                  </button>
                </Card>
              </div>
            ) : (
              <Card
                variant="muted"
                padding="lg"
                className="flex flex-col items-center gap-4 py-12 text-center"
              >
                <span
                  aria-hidden="true"
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary-ink"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-8 w-8"
                  >
                    <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 9H6" />
                    <circle cx="10" cy="21" r="1" />
                    <circle cx="18" cy="21" r="1" />
                  </svg>
                </span>
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-ink">
                    Your cart is empty
                  </h2>
                  <p className="max-w-md text-sm text-ink-muted">
                    Find fresh groceries from nearby shops and add your favorites
                    to the basket.
                  </p>
                </div>
                <Link
                  href="/#featured-products"
                  className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas hover:bg-primary-hover"
                >
                  Browse groceries
                </Link>
              </Card>
            )}
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
