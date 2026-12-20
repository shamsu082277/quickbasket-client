"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/constants";
import { useAuth, type AccountRole } from "@/features/auth/context/auth-provider";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: AccountRole;
}

function ProtectedRouteContent({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const returnTo = `${pathname || ROUTES.home}${window.location.search}`;
      router.replace(`${ROUTES.login}?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (requiredRole && user.role !== requiredRole) {
      router.replace(ROUTES.dashboard);
    }
  }, [isLoading, pathname, requiredRole, router, user]);

  if (isLoading || !user || (requiredRole && user.role !== requiredRole)) {
    return (
      <main
        aria-busy="true"
        className="grid min-h-screen place-items-center bg-canvas px-4 text-sm text-ink-muted"
      >
        <p role="status">Checking your QuickBasket account...</p>
      </main>
    );
  }

  return children;
}

export function ProtectedRoute(props: ProtectedRouteProps) {
  return (
    <Suspense
      fallback={
        <main
          aria-busy="true"
          className="grid min-h-screen place-items-center bg-canvas px-4 text-sm text-ink-muted"
        >
          <p role="status">Loading protected page...</p>
        </main>
      }
    >
      <ProtectedRouteContent {...props} />
    </Suspense>
  );
}
