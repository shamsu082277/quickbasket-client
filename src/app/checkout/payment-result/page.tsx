"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button, Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { useAuth } from "@/features/auth/context/auth-provider";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { formatCurrency } from "@/lib";
import { paymentApi, type ApiPayment } from "@/services";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const cancelled = searchParams.get("cancelled") === "1";
  const { user, isLoading: authLoading } = useAuth();
  const [payment, setPayment] = useState<ApiPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState("");
  const [reloadAttempt, setReloadAttempt] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "customer") {
      setLoading(false);
      return;
    }
    if (!orderId) {
      setError("The payment return did not include an order reference.");
      setLoading(false);
      return;
    }

    let active = true;
    let attempt = 0;
    let timer: number | undefined;

    const loadStatus = async () => {
      try {
        const result =
          cancelled && attempt === 0 && reloadAttempt === 0
            ? await paymentApi.cancelSession(orderId)
            : await paymentApi.statusForOrder(orderId);
        if (!active) return;
        setPayment(result);
        setError("");
        if (!cancelled && result.status === "pending" && attempt < 10) {
          attempt += 1;
          timer = window.setTimeout(loadStatus, 3000);
        } else {
          setLoading(false);
        }
      } catch (cause: unknown) {
        if (!active) return;
        if (attempt < 3) {
          attempt += 1;
          timer = window.setTimeout(loadStatus, 3000);
        } else {
          setError(cause instanceof Error ? cause.message : "Payment status could not be loaded.");
          setLoading(false);
        }
      }
    };
    setLoading(true);
    void loadStatus();

    return () => {
      active = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [authLoading, cancelled, orderId, reloadAttempt, user]);

  async function handleRetryPayment() {
    if (!orderId) return;
    setError("");
    setRetrying(true);
    try {
      const nextSession = await paymentApi.initiate(orderId);
      window.location.assign(nextSession.checkoutUrl);
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Payment could not be restarted.");
      setRetrying(false);
    }
  }

  const heading =
    payment?.status === "paid"
      ? "Payment confirmed"
      : payment?.status === "failed"
        ? "Payment was not completed"
        : payment?.status === "cancelled" || cancelled
          ? "Payment was cancelled"
          : payment?.status === "pending"
            ? "Payment is still processing"
            : "Payment status";

  const canRetry =
    Boolean(payment) &&
    payment?.status !== "paid" &&
    payment?.status !== "refunded" &&
    payment?.orderStatus !== "cancelled";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="max-w-2xl">
            <Card variant="elevated" className="space-y-4 text-center">
              <p className="text-sm font-semibold text-primary-ink">QuickBasket payment</p>
              <h1 className="font-display text-2xl font-bold text-ink">{loading ? "Checking payment" : heading}</h1>
              {loading ? (
                <p role="status" className="animate-pulse text-sm text-ink-muted">Confirming the payment status with QuickBasket...</p>
              ) : !user || user.role !== "customer" ? (
                <p className="text-sm text-ink-muted">Sign in with the customer account used for this order to view its verified payment status.</p>
              ) : payment ? (
                <>
                  <p className="text-sm text-ink-muted">
                    Order {payment.orderNumber ?? orderId}. The status below comes from your verified QuickBasket payment record.
                  </p>
                  <p className="text-lg font-bold capitalize text-ink">{payment.status.replaceAll("_", " ")}</p>
                  <p className="text-sm text-ink-muted">Amount: {formatCurrency(Math.round(payment.amount * 100))}</p>
                  {payment.status === "pending" && (
                    <>
                      <p className="text-sm text-ink-muted">The provider has not confirmed the result yet. This page checks the Stripe session directly without showing success before verification.</p>
                      <button type="button" onClick={() => setReloadAttempt((attempt) => attempt + 1)} className="mx-auto inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-semibold text-ink">
                        Refresh payment status
                      </button>
                    </>
                  )}
                  {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                </>
              ) : (
                <p role={error ? "alert" : "status"} className="text-sm text-ink-muted">
                  {error || "No payment record for this order was found in your account."}
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {canRetry && (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => void handleRetryPayment()}
                    disabled={retrying}
                  >
                    {retrying ? "Opening Stripe..." : "Retry payment"}
                  </Button>
                )}
                <Link href="/dashboard" className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas">
                  View your orders
                </Link>
                <Link href="/" className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-semibold text-ink">
                  Continue shopping
                </Link>
              </div>
            </Card>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <ProtectedRoute requiredRole="customer">
      <Suspense
        fallback={
          <main className="min-h-screen bg-canvas p-8">
            <div className="mx-auto h-72 max-w-2xl animate-pulse rounded-2xl bg-surface" />
          </main>
        }
      >
        <PaymentResultContent />
      </Suspense>
    </ProtectedRoute>
  );
}
