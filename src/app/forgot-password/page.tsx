"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, Card, Container, Input, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="sm">
            <Card variant="elevated" className="mx-auto max-w-lg space-y-5">
              <div className="space-y-2 text-center">
                <h1 className="font-display text-3xl font-bold text-ink">
                  Reset your password
                </h1>
                <p className="text-sm text-ink-muted">
                  Enter your email to request a password reset.
                </p>
              </div>

              {submitted && (
                <p
                  role="status"
                  className="rounded-xl border border-primary/20 bg-primary-soft px-3.5 py-3 text-sm text-primary-ink"
                >
                  Password reset is a frontend preview. No email was sent.
                </p>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="you@example.com"
                />
                <Button type="submit" fullWidth size="lg">
                  Send reset instructions
                </Button>
              </form>

              <p className="text-center text-sm">
                <Link
                  href={ROUTES.login}
                  className="font-semibold text-primary-ink hover:underline"
                >
                  Back to sign in
                </Link>
              </p>
            </Card>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
