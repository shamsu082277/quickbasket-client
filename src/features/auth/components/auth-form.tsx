"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge, Button, Card, Container, Input, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";
import {
  useAuth,
  type AccountRole,
  type AuthResult,
} from "@/features/auth/context/auth-provider";

type AuthMode = "login" | "register";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const { login, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AccountRole>("customer");
  const [feedback, setFeedback] = useState<AuthResult | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result =
      mode === "login"
        ? login(email, password)
        : register({ name, email, password, role });
    setFeedback(result);
  }

  const isRegister = mode === "register";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="sm">
            <Card variant="elevated" className="mx-auto max-w-lg space-y-6">
              <div className="space-y-2 text-center">
                <Badge variant="primary">QuickBasket account</Badge>
                <h1 className="font-display text-3xl font-bold text-ink">
                  {isRegister ? "Create your account" : "Welcome back"}
                </h1>
                <p className="text-sm text-ink-muted">
                  {isRegister
                    ? "Join your neighborhood grocery community."
                    : "Sign in to continue shopping local."}
                </p>
              </div>

              {feedback && (
                <div
                  role={feedback.ok ? "status" : "alert"}
                  className={`rounded-xl border px-3.5 py-3 text-sm ${
                    feedback.ok
                      ? "border-success/30 bg-success-soft text-success"
                      : "border-danger/30 bg-danger-soft text-danger"
                  }`}
                >
                  {feedback.message}
                  {feedback.ok && (
                    <Link
                      href={ROUTES.profile}
                      className="ml-1 font-semibold underline underline-offset-2"
                    >
                      Go to profile
                    </Link>
                  )}
                </div>
              )}

              <form className="space-y-4" onSubmit={handleSubmit}>
                {isRegister && (
                  <>
                    <Input
                      label="Full name"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      minLength={2}
                      placeholder="Your name"
                    />
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="account-role"
                        className="text-sm font-medium text-ink"
                      >
                        Account type
                      </label>
                      <select
                        id="account-role"
                        value={role}
                        onChange={(event) => {
                          const nextRole = event.currentTarget.value;
                          if (
                            nextRole === "customer" ||
                            nextRole === "store-manager"
                          ) {
                            setRole(nextRole);
                          }
                        }}
                        className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
                      >
                        <option value="customer">Customer</option>
                        <option value="store-manager">Store Manager</option>
                      </select>
                    </div>
                  </>
                )}

                <Input
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="you@example.com"
                />
                <Input
                  label="Password"
                  type="password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={isRegister ? 8 : undefined}
                  hint={isRegister ? "Use at least 8 characters." : undefined}
                  placeholder={isRegister ? "At least 8 characters" : "Your password"}
                />

                {!isRegister && (
                  <div className="text-right">
                    <Link
                      href={ROUTES.forgotPassword}
                      className="text-sm font-medium text-primary-ink hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}

                <Button type="submit" fullWidth size="lg">
                  {isRegister ? "Create account" : "Sign in"}
                </Button>
              </form>

              <p className="text-center text-sm text-ink-muted">
                {isRegister ? "Already have an account?" : "New to QuickBasket?"}{" "}
                <Link
                  href={isRegister ? ROUTES.login : ROUTES.register}
                  className="font-semibold text-primary-ink hover:underline"
                >
                  {isRegister ? "Sign in" : "Create an account"}
                </Link>
              </p>
              <p className="text-center text-xs text-ink-subtle">
                Frontend demo only. Account details are kept temporarily in this
                session and are not sent to a server.
              </p>
            </Card>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
