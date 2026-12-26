"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card, Container, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";
import { authApi, type ApiPublicProfile } from "@/services";

export function PublicProfileView({ username }: { username: string }) {
  const [profile, setProfile] = useState<ApiPublicProfile | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authApi
      .publicProfile(username)
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "This public profile could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [username]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="sm">
            {isLoading ? (
              <Card variant="muted" role="status" className="text-center text-sm text-ink-muted">
                Loading public profile...
              </Card>
            ) : profile ? (
              <Card variant="elevated" className="space-y-5 text-center">
                <div className="mx-auto">
                  {profile.profilePicture ? (
                    <Image
                      src={profile.profilePicture}
                      alt={`${profile.name}'s profile picture`}
                      width={112}
                      height={112}
                      unoptimized
                      className="mx-auto h-28 w-28 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-primary-soft font-display text-4xl font-bold text-primary-ink"
                    >
                      {profile.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Badge variant="primary">QuickBasket public profile</Badge>
                  <h1 className="font-display text-3xl font-bold text-ink">
                    {profile.name}
                  </h1>
                  <p className="text-sm text-ink-muted">@{profile.username}</p>
                </div>
                <p className="text-xs text-ink-subtle">
                  Contact information is not shown on public profiles.
                </p>
                <Link
                  href={ROUTES.home}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-border-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-primary-soft/40"
                >
                  Visit QuickBasket
                </Link>
              </Card>
            ) : (
              <Card variant="muted" className="space-y-4 text-center">
                <h1 className="font-display text-2xl font-bold text-ink">
                  Profile not found
                </h1>
                <p role="alert" className="text-sm text-ink-muted">
                  {error || "This public profile is unavailable."}
                </p>
                <Link
                  href={ROUTES.home}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas hover:bg-primary-hover"
                >
                  Back to QuickBasket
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
