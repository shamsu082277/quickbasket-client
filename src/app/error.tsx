"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  reset,
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center px-5 py-16">
      <section className="w-full max-w-lg rounded-3xl border border-border bg-surface p-8 text-center shadow-card sm:p-10">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">
          Something went wrong
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-ink">
          We hit a small snag.
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-muted">
          This page could not be loaded. Try again, or head back to the
          QuickBasket storefront.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-canvas transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border-strong px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
