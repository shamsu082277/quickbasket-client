"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Badge, Button, Card, Container, Input, Section, SiteFooter, SiteHeader } from "@/components";
import { ROUTES } from "@/constants";
import {
  useAuth,
  type AccountRole,
  type AuthResult,
} from "@/features/auth/context/auth-provider";
import { env } from "@/lib";
import { useToast } from "@/features/notifications";

interface GoogleCredentialResponse {
  credential: string;
  select_by?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    element: HTMLElement,
    config: { theme: string; size: string; shape: string; text: string; width: number },
  ) => void;
  cancel: () => void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
    __quickbasketGoogleInitialized?: boolean;
  }
}

type AuthMode = "login" | "register";

const MAX_PROFILE_PICTURE_BYTES = 512 * 1024;
const PROFILE_PICTURE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("The selected profile picture could not be read."));
    reader.onerror = () => reject(new Error("The selected profile picture could not be read."));
    reader.readAsDataURL(file);
  });
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const { login, googleLogin, register } = useAuth();
  const router = useRouter();
  const notifications = useToast();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profilePictureError, setProfilePictureError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Exclude<AccountRole, "admin">>("customer");
  const [feedback, setFeedback] = useState<AuthResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (mode !== "login" || !env.googleClientId || !googleButtonRef.current) return;
    if (window.__quickbasketGoogleInitialized) return;

    const initializeGoogle = () => {
      const googleId = window.google?.accounts?.id;
      if (!googleId || !googleButtonRef.current) return;
      googleId.initialize({
        client_id: env.googleClientId,
        callback: async (response) => {
          setGoogleLoading(true);
          try {
            const result = await googleLogin(response.credential);
            setFeedback(result);
            notifications[result.ok ? "success" : "error"](result.message);
            if (result.ok) {
              const requestedPath = new URLSearchParams(window.location.search).get("next");
              if (requestedPath) {
                try {
                  const target = new URL(requestedPath, window.location.origin);
                  if (
                    target.origin === window.location.origin &&
                    target.pathname !== ROUTES.login &&
                    target.pathname !== ROUTES.register
                  ) {
                    router.replace(`${target.pathname}${target.search}${target.hash}`);
                    return;
                  }
                } catch {
                  // Fall through to the role dashboard.
                }
              }
              router.replace(ROUTES.dashboard);
            }
          } finally {
            setGoogleLoading(false);
          }
        },
      });
      googleId.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: Math.min(googleButtonRef.current.offsetWidth || 360, 420),
      });
      window.__quickbasketGoogleInitialized = true;
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existingScript) {
      if (window.google?.accounts?.id) initializeGoogle();
      else existingScript.addEventListener("load", initializeGoogle, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.head.appendChild(script);
  }, [googleLogin, mode, notifications, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const result =
        mode === "login"
          ? await login(email, password)
          : await register({
              name,
              username: username.trim() || undefined,
              ...(profilePicture
                ? { profilePicture: await fileToDataUrl(profilePicture) }
                : {}),
              email,
              password,
              role,
            });
      setFeedback(result);
      notifications[result.ok ? "success" : "error"](result.message);
      if (mode === "login" && result.ok) {
        const requestedPath = new URLSearchParams(window.location.search).get("next");
        let destination: string = ROUTES.dashboard;
        if (requestedPath) {
          try {
            const target = new URL(requestedPath, window.location.origin);
            if (
              target.origin === window.location.origin &&
              target.pathname !== ROUTES.login &&
              target.pathname !== ROUTES.register
            ) {
              destination = `${target.pathname}${target.search}${target.hash}`;
            }
          } catch {
            destination = ROUTES.dashboard;
          }
        }
        router.replace(destination);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to create your account. Please try again.";
      setFeedback({ ok: false, message });
      notifications.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const isRegister = mode === "register";

  function handleGoogleSetupMessage() {
    setFeedback({
      ok: false,
      message:
        "Google login is not configured yet. Add the Google OAuth Web client ID to the frontend and backend environment files.",
    });
  }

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
                  {feedback.ok && !feedback.pendingApproval && (
                    <Link
                      href={ROUTES.profile}
                      className="ml-1 font-semibold underline underline-offset-2"
                    >
                      Go to profile
                    </Link>
                  )}

                </div>
              )}

              {!isRegister && (
                <div className="space-y-3">
                  {env.googleClientId ? (
                    <div
                      ref={googleButtonRef}
                      aria-busy={googleLoading}
                      className="flex min-h-11 justify-center overflow-hidden rounded-xl"
                    />
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      fullWidth
                      size="lg"
                      onClick={handleGoogleSetupMessage}
                      disabled={googleLoading}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                      >
                        <path fill="#4285F4" d="M21.35 12.2c0-.74-.07-1.45-.19-2.13H12v4.03h5.24a4.48 4.48 0 0 1-1.94 2.94v3h3.14c1.84-1.69 2.91-4.18 2.91-7.84Z" />
                        <path fill="#34A853" d="M12 21.75c2.63 0 4.84-.87 6.45-2.36l-3.15-2.44c-.87.58-1.99.93-3.3.93-2.54 0-4.69-1.72-5.46-4.03H3.28v2.52A9.75 9.75 0 0 0 12 21.75Z" />
                        <path fill="#FBBC05" d="M6.54 13.85A5.85 5.85 0 0 1 6.24 12c0-.64.11-1.27.3-1.85V7.63H3.28A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.06 1.03 4.37l3.26-2.52Z" />
                        <path fill="#EA4335" d="M12 6.12c1.43 0 2.71.49 3.72 1.46l2.79-2.79A9.36 9.36 0 0 0 12 2.25a9.75 9.75 0 0 0-8.72 5.38l3.26 2.52C7.31 7.84 9.46 6.12 12 6.12Z" />
                      </svg>
                      Continue with Google
                    </Button>
                  )}
                  {googleLoading && (
                    <p role="status" className="text-center text-xs text-ink-muted">
                      Signing in with Google...
                    </p>
                  )}
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-border" />
                    <span className="text-xs text-ink-subtle">or sign in with email</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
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
                    <Input
                      label="Username / profile URL"
                      autoComplete="username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      minLength={3}
                      maxLength={30}
                      pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,28}[A-Za-z0-9]"
                      placeholder="Leave blank for an automatic username"
                      hint="Use 3–30 letters, numbers, underscores, or hyphens. You can change your username later."
                    />
                    <Input
                      label="Profile picture (optional)"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0] ?? null;
                        if (!file) {
                          setProfilePicture(null);
                          setProfilePictureError("");
                          return;
                        }
                        if (!PROFILE_PICTURE_TYPES.includes(file.type)) {
                          setProfilePicture(null);
                          setProfilePictureError("Choose a PNG, JPEG, or WebP image.");
                          event.currentTarget.value = "";
                          return;
                        }
                        if (file.size > MAX_PROFILE_PICTURE_BYTES) {
                          setProfilePicture(null);
                          setProfilePictureError("Profile pictures must be 512 KB or smaller.");
                          event.currentTarget.value = "";
                          return;
                        }
                        setProfilePicture(file);
                        setProfilePictureError("");
                      }}
                      error={profilePictureError}
                      hint={
                        profilePicture
                          ? `${profilePicture.name} selected. This picture cannot be changed after registration.`
                          : "Optional; PNG, JPEG, or WebP up to 512 KB. It can only be uploaded during registration."
                      }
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
                  minLength={isRegister ? 12 : undefined}
                  hint={isRegister ? "Use at least 12 characters." : undefined}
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

                <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
                  {isSubmitting
                    ? isRegister ? "Creating account..." : "Signing in..."
                    : isRegister ? "Create account" : "Sign in"}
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
                Store Manager applications require administrator approval before sign-in.
              </p>
            </Card>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
