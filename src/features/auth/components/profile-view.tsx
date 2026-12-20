"use client";

import Link from "next/link";
import { Badge, Button, Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";
import { useAuth } from "@/features/auth/context/auth-provider";
import { useState } from "react";

export function ProfileView() {
  const { user, isLoading, logout } = useAuth();
  const [feedback, setFeedback] = useState("");

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? `Signed out on this device, but server logout failed: ${error.message}`
          : "Signed out on this device, but server logout failed.",
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="sm">
            {user ? (
              <Card variant="elevated" className="space-y-5">
                <div className="space-y-2">
                  <Badge variant="primary">QuickBasket profile</Badge>
                  <h1 className="font-display text-3xl font-bold text-ink">
                    Your profile
                  </h1>
                  <p className="text-sm text-ink-muted">
                    Your account details from QuickBasket.
                  </p>
                </div>

                <dl className="divide-y divide-border/70 rounded-xl border border-border">
                  <div className="flex flex-wrap justify-between gap-2 p-4">
                    <dt className="text-sm text-ink-muted">Name</dt>
                    <dd className="text-sm font-semibold text-ink">{user.name}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 p-4">
                    <dt className="text-sm text-ink-muted">Email</dt>
                    <dd className="text-sm font-semibold text-ink">{user.email}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 p-4">
                    <dt className="text-sm text-ink-muted">Account type</dt>
                    <dd className="text-sm font-semibold capitalize text-ink">
                      {user.role === "store-manager"
                        ? "Store Manager"
                        : user.role === "admin"
                          ? "Admin"
                          : "Customer"}
                    </dd>
                  </div>
                </dl>

                {feedback && <p role="alert" className="text-sm text-danger">{feedback}</p>}
                <Button variant="outline" onClick={() => void handleLogout()}>
                  Sign out
                </Button>
              </Card>
            ) : isLoading ? (
              <Card variant="muted" role="status" className="text-center text-sm text-ink-muted">
                Loading your profile...
              </Card>
            ) : (
              <Card variant="muted" className="space-y-4 text-center">
                <h1 className="font-display text-2xl font-bold text-ink">
                  Sign in to view your profile
                </h1>
                <p className="text-sm text-ink-muted">
                  Your profile is available after signing in or creating a
                  QuickBasket account.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    href={ROUTES.login}
                    className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas hover:bg-primary-hover"
                  >
                    Sign in
                  </Link>
                  <Link
                    href={ROUTES.register}
                    className="inline-flex h-10 items-center rounded-xl border border-border-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-primary-soft/40"
                  >
                    Create account
                  </Link>
                </div>
              </Card>
            )}
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
