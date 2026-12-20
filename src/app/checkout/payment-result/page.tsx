"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { useAuth } from "@/features/auth/context/auth-provider";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { formatCurrency } from "@/lib";
import { paymentApi, type ApiPayment } from "@/services";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const { user, isLoading: authLoading } = useAuth();
  const [payment, setPayment] = useState<ApiPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    paymentApi
      .myHistory()
      .then(({ payments }) => {
        if (active) {
          setPayment(payments.find((item) => item.orderId === orderId) ?? null);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Payment status could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, orderId, user]);

  const heading =
    payment?.status === "paid"
      ? "Payment confirmed"
      : payment?.status === "failed"
        ? "Payment was not completed"
        : payment?.status === "cancelled"
          ? "Payment was cancelled"
          : payment?.status === "pending"
            ? "Payment is still processing"
            : "Payment status";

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
                    Order {orderId}. The status below comes from your account&apos;s payment record, not from the return link.
                  </p>
                  <p className="text-lg font-bold text-ink">{payment.status.replaceAll("_", " ")}</p>
                  <p className="text-sm text-ink-muted">Amount: {formatCurrency(Math.round(payment.amount * 100))}</p>
                  {payment.status === "pending" && (
                    <p className="text-sm text-ink-muted">The provider has not confirmed the result yet. Check your order history again shortly.</p>
                  )}
                </>
              ) : (
                <p role={error ? "alert" : "status"} className="text-sm text-ink-muted">
                  {error || "No payment record for this order was found in your account."}
                </p>
              )}
              <div className="flex justify-center gap-3 pt-2">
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
