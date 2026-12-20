import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-5 py-16">
      <section className="w-full max-w-lg rounded-3xl border border-border bg-surface p-8 text-center shadow-card sm:p-10">
        <p className="font-display text-6xl font-extrabold tracking-tight text-primary">
          404
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-ink">
          We can&apos;t find that page.
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-muted">
          The page may have moved, or the link may be out of date.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-canvas transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Return to QuickBasket
        </Link>
      </section>
    </main>
  );
}
