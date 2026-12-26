"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Badge, Button, Card, Container, Input, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";
import { useAuth } from "@/features/auth/context/auth-provider";
import { authApi, type ApiPublicProfile } from "@/services";

interface ProfileForm {
  name: string;
  username: string;
  phoneNumber: string;
  address: string;
}

export function ProfileView() {
  const { user, isLoading, logout, updateProfile } = useAuth();
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    username: "",
    phoneNumber: "",
    address: "",
  });
  const [publicProfile, setPublicProfile] = useState<ApiPublicProfile | null>(null);
  const [publicProfileError, setPublicProfileError] = useState("");
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    authApi
      .me()
      .then((profile) => {
        if (!active) return;
        setForm({
          name: profile.name,
          username: profile.username,
          phoneNumber: profile.phoneNumber ?? "",
          address: profile.address ?? "",
        });
      })
      .catch((error: unknown) => {
        if (active) {
          setFeedback({
            ok: false,
            message: error instanceof Error ? error.message : "Your profile could not be loaded.",
          });
        }
      })
      .finally(() => {
        if (active) setIsLoadingProfile(false);
      });

    authApi
      .publicProfile(user.username)
      .then((profile) => {
        if (active) {
          setPublicProfile(profile);
          setPublicProfileError("");
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setPublicProfile(null);
        setPublicProfileError(
          error instanceof Error ? error.message : "Your public profile preview is unavailable.",
        );
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    const result = await updateProfile({
      name: form.name.trim(),
      username: form.username.trim(),
      phoneNumber: form.phoneNumber.trim(),
      address: form.address.trim(),
    });
    setFeedback(result);
    setIsSaving(false);
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      setFeedback({
        ok: false,
        message:
          error instanceof Error
            ? `Signed out on this device, but server logout failed: ${error.message}`
            : "Signed out on this device, but server logout failed.",
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="sm">
            {user ? (
              <Card variant="elevated" className="space-y-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  {publicProfile?.profilePicture ? (
                    <Image
                      src={publicProfile.profilePicture}
                      alt={`${user.name}'s profile picture`}
                      width={96}
                      height={96}
                      unoptimized
                      className="h-24 w-24 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-primary-soft font-display text-3xl font-bold text-primary-ink"
                    >
                      {user.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Badge variant="primary">QuickBasket profile</Badge>
                    <h1 className="font-display text-3xl font-bold text-ink">
                      Your profile
                    </h1>
                    <p className="text-sm text-ink-muted">
                      Your picture is public and can only be uploaded during registration.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-surface-muted/50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                    Public profile URL
                  </p>
                  <Link
                    href={ROUTES.publicProfile(user.username)}
                    className="mt-1 inline-block break-all text-sm font-semibold text-primary-ink underline underline-offset-2"
                  >
                    {ROUTES.publicProfile(user.username)}
                  </Link>
                  {publicProfileError && (
                    <p role="status" className="mt-2 text-xs text-ink-subtle">
                      Profile preview unavailable: {publicProfileError}
                    </p>
                  )}
                </div>

                <form className="space-y-4" onSubmit={handleSave}>
                  <Input
                    label="Full name"
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, name: event.target.value }))
                    }
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                  />
                  <Input
                    label="Username"
                    value={form.username}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, username: event.target.value }))
                    }
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,28}[A-Za-z0-9]"
                    autoComplete="username"
                    hint="Changing your username also changes your public profile URL."
                  />
                  <Input
                    label="Phone number"
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, phoneNumber: event.target.value }))
                    }
                    maxLength={32}
                    autoComplete="tel"
                  />
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profile-address" className="text-sm font-medium text-ink">
                      Address
                    </label>
                    <textarea
                      id="profile-address"
                      value={form.address}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, address: event.target.value }))
                      }
                      maxLength={500}
                      autoComplete="street-address"
                      rows={3}
                      className="w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
                    />
                  </div>

                  <div className="rounded-xl border border-border p-4">
                    <p className="text-sm font-medium text-ink">Email address</p>
                    <p className="mt-1 break-all text-sm text-ink-muted">{user.email}</p>
                    <p className="mt-1 text-xs text-ink-subtle">
                      Your email, phone number, and address are private.
                    </p>
                  </div>
                  <p className="text-sm text-ink-muted">
                    Account type:{" "}
                    <span className="font-semibold text-ink">
                      {user.role === "store-manager"
                        ? "Store Manager"
                        : user.role === "admin"
                          ? "Admin"
                          : "Customer"}
                    </span>
                  </p>

                  {feedback && (
                    <p
                      role={feedback.ok ? "status" : "alert"}
                      className={`text-sm ${feedback.ok ? "text-success" : "text-danger"}`}
                    >
                      {feedback.message}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <Button type="submit" disabled={isSaving || isLoadingProfile}>
                      {isSaving ? "Saving profile..." : "Save profile"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => void handleLogout()}>
                      Sign out
                    </Button>
                  </div>
                </form>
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
