"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth/context/auth-provider";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import {
  DASHBOARD_NAV,
  DASHBOARD_ROLES,
  DASHBOARD_STATS,
  getDashboardRecords,
  type DashboardRecord,
  type DashboardRole,
} from "@/features/dashboard/data/dashboard-data";
import { formatCurrency } from "@/lib";

interface ToastMessage {
  id: number;
  message: string;
  kind: "success" | "info";
}

const ICONS: Record<string, ReactNode> = {
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  users: (
    <>
      <path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20" />
      <circle cx="9.5" cy="7" r="4" />
      <path d="M17 3.2a4 4 0 0 1 0 7.6M21 20v-1.5a4 4 0 0 0-3-3.87" />
    </>
  ),
  "store-users": (
    <>
      <path d="M3 10h18l-1.3-6H4.3L3 10Z" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
      <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2 2 0 0 0 4 0" />
    </>
  ),
  store: (
    <>
      <path d="M3 10h18l-1.3-6H4.3L3 10Z" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
      <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2 2 0 0 0 4 0" />
    </>
  ),
  category: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </>
  ),
  receipt: (
    <>
      <path d="M5 3.5h14v17l-3.5-2-3.5 2-3.5-2-3.5 2v-17Z" />
      <path d="M8.5 8h7M8.5 12h7" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  box: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  inventory: (
    <>
      <path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h4" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.2 11h11.3l2-8H6" />
      <circle cx="9" cy="19" r="1.5" />
      <circle cx="17" cy="19" r="1.5" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 15 4-4 3 2 6-7" />
    </>
  ),
  star: (
    <>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    </>
  ),
  delivery: (
    <>
      <path d="M3 6h11v11H3zM14 10h4l3 3v4h-7" />
      <circle cx="7.5" cy="18" r="2" />
      <circle cx="17.5" cy="18" r="2" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z" />
      <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </>
  ),
};

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name] ?? ICONS.grid}
    </svg>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    /review|pending|low stock|preparing/i.test(status)
      ? "bg-warning-soft text-warning"
      : /refunded|cancelled/i.test(status)
        ? "bg-danger-soft text-danger"
        : /delivered|paid|open|active|verified|published|in stock|ready/i.test(
              status,
            )
          ? "bg-success-soft text-success"
          : "bg-surface-muted text-ink-muted";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}
    >
      <span aria-hidden="true" className="mr-1.5">
        •
      </span>
      {status}
    </span>
  );
}

function DashboardTable({
  rows,
  section,
  role,
  onAction,
}: {
  rows: DashboardRecord[];
  section: string;
  role: DashboardRole;
  onAction: (message: string) => void;
}) {
  const columns = role === "admin" && section === "Manage transactions"
    ? ["Transaction", "Date", "Status", "Amount", ""]
    : role === "store-manager" && section === "Inventory"
      ? ["Product", "Category", "Stock", "Status", ""]
      : role === "store-manager" && section === "Manage Orders"
        ? ["Order", "Details", "Status", "Total", ""]
        : role === "customer"
          ? ["Shop", "Placed", "Status", "Total", ""]
          : ["Name", "Details", "Status", "Summary", ""];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] border-collapse text-left">
        <caption className="sr-only">{section} sample data</caption>
        <thead>
          <tr className="border-b border-border bg-surface-muted/45">
            {columns.map((column, index) => (
              <th
                key={`${column}-${index}`}
                scope="col"
                className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-subtle"
              >
                {column || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {rows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-canvas/65">
              <th scope="row" className="px-5 py-4 font-medium">
                <span className="block text-sm font-semibold text-ink">
                  {row.name}
                </span>
                <span className="mt-1 block text-xs text-ink-subtle">
                  {row.subtitle}
                </span>
              </th>
              <td className="px-5 py-4 text-sm text-ink-muted">
                <span className="block">{row.detail}</span>
                <span className="mt-1 block text-xs text-ink-subtle">
                  {row.id}
                </span>
              </td>
              <td className="px-5 py-4">
                <StatusPill status={row.status} />
              </td>
              <td className="px-5 py-4 text-sm font-semibold text-ink">
                {row.value}
              </td>
              <td className="px-5 py-4 text-right">
                <button
                  type="button"
                  aria-label={`View ${row.name}`}
                  onClick={() =>
                    onAction(`${row.name} is sample dashboard information.`)
                  }
                  className="inline-grid h-9 w-9 place-items-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span aria-hidden="true" className="text-lg leading-none">
                    ···
                  </span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SkeletonRows() {
  return (
    <div aria-label="Refreshing sample data" className="animate-pulse p-5">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-border/70 py-5 last:border-0"
        >
          <div className="h-10 w-10 shrink-0 rounded-full bg-surface-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-36 rounded bg-surface-muted" />
            <div className="h-3 w-24 rounded bg-surface-muted" />
          </div>
          <div className="hidden h-6 w-20 rounded-full bg-surface-muted sm:block" />
          <div className="h-3 w-16 rounded bg-surface-muted" />
        </div>
      ))}
    </div>
  );
}

export function DashboardView() {
  const { user } = useAuth();
  const [role, setRole] = useState<DashboardRole>(
    user?.role === "store-manager" ? "store-manager" : "customer",
  );
  const [section, setSection] = useState("Overview");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [productName, setProductName] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productStock, setProductStock] = useState("");
  const [formError, setFormError] = useState("");
  const [extraProducts, setExtraProducts] = useState<DashboardRecord[]>([]);
  const roleData = DASHBOARD_ROLES.find((item) => item.id === role)!;
  const nav = DASHBOARD_NAV[role];
  const stats = DASHBOARD_STATS[role];
  const activeSection = nav.some((item) => item.label === section)
    ? section
    : "Overview";
  const records = useMemo(() => {
    const base = getDashboardRecords(role, activeSection);
    const combined =
      role === "store-manager" && activeSection === "Manage Products"
        ? [...extraProducts, ...base]
        : base;
    const query = search.trim().toLowerCase();
    return query
      ? combined.filter((record) =>
          [
            record.id,
            record.name,
            record.subtitle,
            record.detail,
            record.status,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query),
        )
      : combined;
  }, [activeSection, extraProducts, role, search]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function showToast(message: string, kind: ToastMessage["kind"] = "info") {
    setToast({ id: Date.now(), message, kind });
  }

  function chooseRole(nextRole: DashboardRole) {
    setRole(nextRole);
    setSection("Overview");
    setSearch("");
    setMenuOpen(false);
  }

  function chooseSection(nextSection: string) {
    setSection(nextSection);
    setSearch("");
    setMenuOpen(false);
  }

  function refreshSampleData() {
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      showToast("Sample dashboard data refreshed.", "success");
    }, 650);
  }

  function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = productName.trim();
    const price = Number(productPrice);
    const stock = Number(productStock);

    if (
      name.length < 2 ||
      !productCategory ||
      !productPrice ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      setFormError("Enter a product name, category, and price greater than zero.");
      return;
    }
    if (!productStock || !Number.isInteger(stock) || stock < 0) {
      setFormError("Stock must be a whole number of zero or more.");
      return;
    }

    setExtraProducts((current) => [
      {
        id: `PR-${Date.now().toString().slice(-4)}`,
        name,
        subtitle: productCategory,
        detail: `${stock} units`,
        status: "Draft",
        value: formatCurrency(Math.round(price * 100)),
      },
      ...current,
    ]);
    setProductName("");
    setProductCategory("");
    setProductPrice("");
    setProductStock("");
    setFormError("");
    showToast(`${name} was added to the sample product list.`, "success");
  }

  const greetingName = user?.name.split(" ")[0] || "Nusrat";
  const tableSection =
    activeSection !== "Overview" &&
    activeSection !== "Profile" &&
    activeSection !== "My Shop" &&
    activeSection !== "Add Product" &&
    activeSection !== "Cart";

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas text-ink">
      <div className="flex min-h-screen">
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-border bg-surface lg:flex">
          <BrandMark />
          <div className="mx-4 mt-7 rounded-2xl bg-primary-soft/65 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary-ink">
              Workspace preview
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-ink">{roleData.label}</span>
              <span className="rounded-full bg-surface px-2 py-1 text-[10px] font-semibold text-primary-ink">
                DEMO
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{roleData.description}</p>
          </div>

          <nav aria-label={`${roleData.label} dashboard`} className="mt-7 flex-1 px-3">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-subtle">
              Menu
            </p>
            <ul className="space-y-1">
              {nav.map((item) => (
                <NavButton
                  key={item.label}
                  item={item}
                  active={activeSection === item.label}
                  onClick={() => chooseSection(item.label)}
                />
              ))}
            </ul>
          </nav>

          <div className="m-4 rounded-2xl border border-border bg-canvas p-4">
            <p className="text-xs font-semibold text-ink">Need a hand?</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              Your dashboard preview is ready to explore.
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex text-xs font-bold text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Visit storefront <span aria-hidden="true" className="ml-1">↗</span>
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
            <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-7 lg:px-9">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  aria-label={menuOpen ? "Close dashboard menu" : "Open dashboard menu"}
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((open) => !open)}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border text-ink-muted hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
                >
                  <span aria-hidden="true" className="text-xl">{menuOpen ? "×" : "☰"}</span>
                </button>
                <div className="min-w-0">
                  <p className="truncate text-xs text-ink-subtle">QuickBasket workspace</p>
                  <p className="truncate text-sm font-bold text-ink sm:text-base">
                    {activeSection}
                  </p>
                </div>
              </div>

              <div
                role="group"
                aria-label="Preview dashboard role"
                className="hidden rounded-xl bg-canvas p-1 lg:flex"
              >
                {DASHBOARD_ROLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={role === item.id}
                    onClick={() => chooseRole(item.id)}
                    className={`rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:px-3 ${
                      role === item.id
                        ? "bg-surface text-primary-ink shadow-xs"
                        : "text-ink-subtle hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <ThemeToggle />
                <label className="hidden h-10 w-48 items-center gap-2 rounded-xl border border-border bg-canvas px-3 xl:flex">
                  <Icon name="grid" className="h-4 w-4 text-ink-subtle" />
                  <span className="sr-only">Search dashboard data</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search anything..."
                    className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-ink-subtle"
                  />
                  <kbd className="rounded border border-border bg-surface px-1 text-[10px] text-ink-subtle">
                    /
                  </kbd>
                </label>
                <button
                  type="button"
                  aria-label="Show dashboard notifications"
                  onClick={() => showToast("You’re all caught up in this demo.", "info")}
                  className="relative grid h-10 w-10 place-items-center rounded-xl border border-border text-ink-muted transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Icon name="spark" className="h-[18px] w-[18px]" />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />
                </button>
                <div className="hidden h-9 w-px bg-border sm:block" />
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-bold text-ink">
                    {user?.name || "Nusrat Jahan"}
                  </p>
                  <p className="mt-0.5 text-[10px] capitalize text-ink-subtle">
                    {roleData.label}
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary-ink"
                >
                  {(user?.name || "AM")
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </div>
              </div>
            </div>
            <div className="border-t border-border/70 px-4 py-2.5 lg:hidden">
              <div
                role="group"
                aria-label="Preview dashboard role"
                className="mx-auto flex max-w-md rounded-xl bg-canvas p-1"
              >
                {DASHBOARD_ROLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={role === item.id}
                    onClick={() => chooseRole(item.id)}
                    className={`min-w-0 flex-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      role === item.id
                        ? "bg-surface text-primary-ink shadow-xs"
                        : "text-ink-subtle hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {menuOpen && (
            <div className="fixed inset-0 z-20 bg-ink/25 pt-[126px] lg:hidden">
              <nav
                aria-label={`${roleData.label} mobile dashboard`}
                className="max-h-[calc(100vh-126px)] overflow-y-auto border-b border-border bg-surface px-3 pb-4 shadow-elevated"
              >
                {nav.map((item) => (
                  <NavButton
                    key={item.label}
                    item={item}
                    active={activeSection === item.label}
                    onClick={() => chooseSection(item.label)}
                  />
                ))}
                <Link
                  href="/"
                  className="mt-3 flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Visit storefront
                </Link>
              </nav>
            </div>
          )}

          <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-28 pt-6 sm:px-7 sm:pt-8 lg:px-9 lg:pb-10">
            <div className="mb-6 flex flex-col gap-5 xl:mb-8 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-xs font-semibold text-ink-subtle">
                  Your neighborhood marketplace
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {activeSection === "Overview"
                    ? `Good morning, ${greetingName}`
                    : activeSection}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
                  {activeSection === "Overview"
                    ? overviewDescription(role)
                    : sectionDescription(activeSection, role)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="relative min-w-[150px] flex-1 xl:hidden">
                  <span className="sr-only">Search dashboard data</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search this view"
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-subtle focus:border-primary focus:ring-2 focus:ring-ring/20"
                  />
                </label>
                <button
                  type="button"
                  onClick={refreshSampleData}
                  disabled={loading}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  <span aria-hidden="true" className={loading ? "animate-spin" : ""}>
                    ↻
                  </span>
                  <span className="hidden sm:inline">{loading ? "Refreshing" : "Refresh"}</span>
                </button>
                {role === "store-manager" && activeSection === "Manage Products" && (
                  <button
                    type="button"
                    onClick={() => chooseSection("Add Product")}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-canvas transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Icon name="plus" className="h-4 w-4" />
                    Add product
                  </button>
                )}
              </div>
            </div>

            <div
              role="note"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-border bg-surface-muted px-4 py-3.5 text-sm text-ink-muted"
            >
              <span aria-hidden="true" className="mt-px font-bold">i</span>
              <p>
                <span className="font-bold">Demo dashboard.</span> All names,
                metrics, orders, and activity shown here are mock UI data, not
                live backend information.
              </p>
            </div>

            {activeSection === "Overview" && (
              <Overview
                role={role}
                stats={stats}
                onNavigate={chooseSection}
                onAction={showToast}
              />
            )}

            {tableSection && (
              <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
                <div className="flex flex-col gap-3 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">
                      {activeSection}
                    </h2>
                    <p className="mt-1 text-xs text-ink-subtle">
                      {records.length} sample {records.length === 1 ? "record" : "records"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast("Filters are not connected in this demo.")}
                    className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold text-ink-muted hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span aria-hidden="true">☷</span> Filters
                  </button>
                </div>
                {loading ? (
                  <SkeletonRows />
                ) : records.length > 0 ? (
                  <DashboardTable
                    rows={records}
                    section={activeSection}
                    role={role}
                    onAction={showToast}
                  />
                ) : (
                  <EmptyState
                    title={search ? "No matching records" : "Nothing here yet"}
                    description={
                      search
                        ? "Try a different search term to find sample dashboard data."
                        : "There are no sample records in this view yet."
                    }
                    onClear={search ? () => setSearch("") : undefined}
                  />
                )}
              </section>
            )}

            {activeSection === "Add Product" && role === "store-manager" && (
              <AddProductForm
                name={productName}
                category={productCategory}
                price={productPrice}
                stock={productStock}
                error={formError}
                onName={setProductName}
                onCategory={setProductCategory}
                onPrice={setProductPrice}
                onStock={setProductStock}
                onSubmit={addProduct}
              />
            )}

            {activeSection === "My Shop" && role === "store-manager" && (
              <ShopPanel onAction={showToast} />
            )}

            {activeSection === "Cart" && role === "customer" && (
              <CartPanel onAction={showToast} />
            )}

            {activeSection === "Profile" && (
              <ProfilePanel
                role={role}
                name={user?.name || "Nusrat Jahan"}
                email={user?.email || "nusrat.jahan@example.bd"}
                onAction={showToast}
              />
            )}

            <p className="mt-7 text-center text-xs text-ink-subtle">
              QuickBasket dashboard preview · Mock information for UI demonstration only
            </p>
          </main>
        </div>
      </div>

      <nav
        aria-label="Quick dashboard navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-surface/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur lg:hidden"
      >
        {nav.slice(0, 4).map((item) => (
          <button
            key={item.label}
            type="button"
            aria-current={activeSection === item.label ? "page" : undefined}
            onClick={() => chooseSection(item.label)}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[10px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeSection === item.label ? "text-primary-ink" : "text-ink-subtle"
            }`}
          >
            <Icon name={item.icon} className="h-[18px] w-[18px]" />
            <span className="max-w-full truncate">{item.label}</span>
          </button>
        ))}
      </nav>

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed bottom-24 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-elevated lg:bottom-6 ${
            toast.kind === "success"
              ? "border-success/30 bg-success-soft text-success"
              : "border-border bg-surface text-ink"
          }`}
        >
          <span aria-hidden="true" className="font-bold">
            {toast.kind === "success" ? "✓" : "i"}
          </span>
          {toast.message}
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="ml-auto rounded px-1 text-lg leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

function BrandMark() {
  return (
    <Link
      href="/"
      aria-label="QuickBasket home"
      className="flex h-[72px] items-center gap-3 border-b border-border px-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-canvas">
        <Icon name="cart" className="h-5 w-5" />
      </span>
      <span>
        <span className="block font-display text-base font-extrabold tracking-tight text-ink">
          quickbasket
        </span>
        <span className="mt-0.5 block text-[10px] font-medium text-ink-subtle">
          LOCAL, FRESH, CLOSE
        </span>
      </span>
    </Link>
  );
}

function NavButton({
  item,
  active,
  onClick,
}: {
  item: { label: string; icon: string };
  active: boolean;
  onClick: () => void;
}) {
  return (
    <li className="list-none">
      <button
        type="button"
        aria-current={active ? "page" : undefined}
        onClick={onClick}
        className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          active
            ? "bg-primary-soft text-primary-ink"
            : "text-ink-muted hover:bg-canvas hover:text-ink"
        }`}
      >
        <Icon name={item.icon} className="h-[18px] w-[18px] shrink-0" />
        <span className="truncate">{item.label}</span>
        {active && <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
      </button>
    </li>
  );
}

function overviewDescription(role: DashboardRole) {
  if (role === "admin") {
    return "Here’s a snapshot of activity across your neighborhood marketplace.";
  }
  if (role === "store-manager") {
    return "Here’s how your shop is doing. Keep your shelves stocked and neighbors happy.";
  }
  return "Welcome back. Here’s what’s happening with your neighborhood baskets.";
}

function sectionDescription(section: string, role: DashboardRole) {
  if (section === "Profile") return "Your account details for this dashboard preview.";
  if (section === "Add Product") return "Add an item to the sample shop catalog.";
  if (section === "My Shop") return "A quick look at your neighborhood shop.";
  if (section === "Cart") return "Review the items in your sample basket.";
  if (role === "customer") return "Track recent purchases from your local shops.";
  if (role === "store-manager") return "Review and update your shop’s sample records.";
  return "Review and manage sample marketplace information.";
}

function Overview({
  role,
  stats,
  onNavigate,
  onAction,
}: {
  role: DashboardRole;
  stats: { label: string; value: string; trend: string; icon: string }[];
  onNavigate: (section: string) => void;
  onAction: (message: string) => void;
}) {
  const quickRecords =
    role === "customer"
      ? getDashboardRecords(role, "My Orders")
      : role === "store-manager"
        ? getDashboardRecords(role, "Manage Orders")
        : getDashboardRecords(role, "Manage transactions");

  return (
    <div className="space-y-6">
      <section
        aria-label="Summary statistics"
        className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4"
      >
        {stats.map((stat, index) => (
          <article
            key={stat.label}
            className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold text-ink-muted">{stat.label}</p>
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl ${
                  index % 2 === 0 ? "bg-primary-soft text-primary-ink" : "bg-accent-soft text-accent-ink"
                }`}
              >
                <Icon name={stat.icon} className="h-[18px] w-[18px]" />
              </span>
            </div>
            <p className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
              {stat.value}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-success">
              <span aria-hidden="true">↗</span>
              <span>{stat.trend}</span>
              <span className="font-normal text-ink-subtle">vs. last month</span>
            </p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                {role === "customer"
                  ? "Your shopping activity"
                  : role === "admin"
                    ? "Marketplace activity"
                    : "Shop performance"}
              </h2>
              <p className="mt-1 text-xs text-ink-subtle">A sample view of recent activity</p>
            </div>
            <button
              type="button"
              onClick={() => onAction("This chart displays sample dashboard data only.")}
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-ink-muted hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              This week <span aria-hidden="true" className="ml-1">⌄</span>
            </button>
          </div>
          <ActivityChart />
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                {role === "customer" ? "Your local shops" : "Quick overview"}
              </h2>
              <p className="mt-1 text-xs text-ink-subtle">
                {role === "customer" ? "Popular around your neighborhood" : "A few things to explore"}
              </p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent-ink">
              <Icon name={role === "customer" ? "store" : "spark"} className="h-[18px] w-[18px]" />
            </span>
          </div>
          <div className="mt-5 space-y-3">
            {(role === "customer"
              ? [
                  ["Narsingdi Bazar", "0.8 km · Local grocery market", "4.9"],
                  ["Mayer Doa Store", "1.1 km · Daily essentials", "4.8"],
                  ["Bhai Bhai General Store", "1.3 km · Fresh vegetables", "4.7"],
                ]
              : role === "admin"
                ? [
                    ["4 shops need review", "Check new manager requests", "Review"],
                    ["18 orders in progress", "Across the marketplace", "Today"],
                    ["6 categories active", "Updated this week", "Live"],
                  ]
                : [
                    ["4 products need restocking", "Keep popular items available", "Stock"],
                    ["8 new orders today", "Ready for your attention", "Orders"],
                    ["Shop rating is 4.9", "From 412 sample reviews", "Great"],
                  ]
            ).map(([title, detail, tag]) => (
              <button
                key={title}
                type="button"
                onClick={() =>
                  role === "customer"
                    ? onNavigate("My Orders")
                    : onAction(`${title} is sample dashboard information.`)
                }
                className="flex w-full items-center gap-3 rounded-xl border border-border/80 p-3 text-left transition-colors hover:border-border-strong hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary-ink">
                  {title.slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-ink">{title}</span>
                  <span className="mt-1 block truncate text-[10px] text-ink-subtle">{detail}</span>
                </span>
                <span className="shrink-0 rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold text-ink-muted">
                  {tag}
                </span>
              </button>
            ))}
          </div>
          {role !== "customer" && (
            <button
              type="button"
              onClick={() =>
                onNavigate(role === "admin" ? "Manage shops" : "Manage Orders")
              }
              className="mt-4 text-xs font-bold text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View all activity <span aria-hidden="true">→</span>
            </button>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              {role === "customer" ? "Recent orders" : "Recent activity"}
            </h2>
            <p className="mt-1 text-xs text-ink-subtle">
              Sample entries for this dashboard preview
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onNavigate(role === "customer" ? "My Orders" : role === "admin" ? "Manage transactions" : "Manage Orders")
            }
            className="text-xs font-bold text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View all
          </button>
        </div>
        <DashboardTable
          rows={quickRecords.slice(0, 3)}
          section="Recent activity"
          role={role}
          onAction={onAction}
        />
      </section>
    </div>
  );
}

function ActivityChart() {
  const bars = [
    { day: "Mon", value: 42 },
    { day: "Tue", value: 68 },
    { day: "Wed", value: 54 },
    { day: "Thu", value: 82 },
    { day: "Fri", value: 61 },
    { day: "Sat", value: 94 },
    { day: "Sun", value: 72 },
  ];

  return (
    <div className="mt-6">
      <div className="flex items-end gap-3 sm:gap-5" role="img" aria-label="Sample activity chart, highest on Saturday">
        {bars.map((bar) => (
          <div key={bar.day} className="flex h-40 min-w-0 flex-1 flex-col justify-end">
            <div className="mb-2 text-center text-[10px] font-semibold text-ink-subtle">
              {bar.day === "Sat" ? "94" : ""}
            </div>
            <div
              style={{ height: `${bar.value}%` }}
              className={`w-full rounded-t-md ${
                bar.day === "Sat" ? "bg-accent" : "bg-primary/75"
              }`}
            />
            <span className="mt-2 text-center text-[10px] text-ink-subtle">
              {bar.day}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-4 h-px bg-border" />
      <p className="mt-3 text-[10px] text-ink-subtle">Illustrative sample activity · Not connected to live data</p>
    </div>
  );
}

function EmptyState({
  title,
  description,
  onClear,
}: {
  title: string;
  description: string;
  onClear?: () => void;
}) {
  return (
    <div className="grid min-h-64 place-items-center px-6 py-12 text-center">
      <div className="max-w-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary-ink">
          <Icon name="box" className="h-6 w-6" />
        </span>
        <h3 className="mt-4 font-display text-base font-bold text-ink">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="mt-4 text-sm font-bold text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear search
          </button>
        )}
      </div>
    </div>
  );
}

function AddProductForm({
  name,
  category,
  price,
  stock,
  error,
  onName,
  onCategory,
  onPrice,
  onStock,
  onSubmit,
}: {
  name: string;
  category: string;
  price: string;
  stock: string;
  error: string;
  onName: (value: string) => void;
  onCategory: (value: string) => void;
  onPrice: (value: string) => void;
  onStock: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const inputClass =
    "mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/20";

  return (
    <section className="max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-7">
      <div className="mb-6 border-b border-border pb-5">
        <h2 className="font-display text-lg font-bold text-ink">Product details</h2>
        <p className="mt-1 text-sm text-ink-muted">
          This form adds an item to the local sample list only.
        </p>
      </div>
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        <div>
          <label htmlFor="product-name" className="text-sm font-semibold text-ink">
            Product name <span aria-hidden="true" className="text-danger">*</span>
          </label>
          <input
            id="product-name"
            value={name}
            onChange={(event) => onName(event.target.value)}
            required
            minLength={2}
            maxLength={80}
            aria-invalid={Boolean(error && !name.trim())}
            aria-describedby="product-name-hint"
            placeholder="e.g. Organic Hass Avocados"
            className={inputClass}
          />
          <p id="product-name-hint" className="mt-1.5 text-xs text-ink-subtle">
            Choose a clear name customers will recognize.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="product-category" className="text-sm font-semibold text-ink">
              Category <span aria-hidden="true" className="text-danger">*</span>
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(event) => onCategory(event.target.value)}
              required
              aria-invalid={Boolean(error && !category)}
              className={inputClass}
            >
              <option value="">Select a category</option>
              <option>Fresh vegetables</option>
              <option>Rice & grains</option>
              <option>Lentils & pulses</option>
              <option>Fish & meat</option>
              <option>Eggs & dairy</option>
              <option>Oil & spices</option>
              <option>Local fruits</option>
            </select>
          </div>
          <div>
            <label htmlFor="product-price" className="text-sm font-semibold text-ink">
              Price (BDT) <span aria-hidden="true" className="text-danger">*</span>
            </label>
            <div className="relative">
              <span aria-hidden="true" className="absolute left-3.5 top-[22px] text-sm text-ink-subtle">৳</span>
              <input
                id="product-price"
                type="number"
                value={price}
                onChange={(event) => onPrice(event.target.value)}
                required
                min="0.01"
                step="0.01"
                inputMode="decimal"
                aria-invalid={Boolean(error && (!price || Number(price) <= 0))}
                className={`${inputClass} pl-7`}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="product-stock" className="text-sm font-semibold text-ink">
            Initial stock <span aria-hidden="true" className="text-danger">*</span>
          </label>
          <input
            id="product-stock"
            type="number"
            value={stock}
            onChange={(event) => onStock(event.target.value)}
            required
            min="0"
            step="1"
            inputMode="numeric"
            aria-invalid={Boolean(error && (!stock || !Number.isInteger(Number(stock)) || Number(stock) < 0))}
            className={inputClass}
            placeholder="0"
          />
        </div>
        {error && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <p className="mr-auto self-center text-xs text-ink-subtle">
            Required fields are marked with an asterisk.
          </p>
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-canvas transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Icon name="plus" className="h-4 w-4" />
            Save sample product
          </button>
        </div>
      </form>
    </section>
  );
}

function ShopPanel({ onAction }: { onAction: (message: string) => void }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
      <div className="bg-ink px-6 py-8 text-canvas sm:px-8">
        <span className="rounded-full bg-canvas/15 px-3 py-1 text-xs font-semibold">
          Sample storefront
        </span>
        <h2 className="mt-4 font-display text-2xl font-bold">Narsingdi Bazar</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-canvas/80">
          Fresh vegetables, rice and daily groceries from trusted local suppliers.
        </p>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-7">
        {[
          ["Location", "Narsingdi Sadar, Narsingdi"],
          ["Opening hours", "Open until 9:00 PM"],
          ["Customer rating", "4.9 / 5 · 312 reviews"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border p-4">
            <p className="text-xs font-semibold text-ink-subtle">{label}</p>
            <p className="mt-2 text-sm font-bold text-ink">{value}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-border p-5 sm:px-7">
        <button
          type="button"
          onClick={() => onAction("Shop settings are not connected in this demo.")}
          className="h-10 rounded-xl border border-border px-4 text-sm font-semibold text-ink-muted hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Shop settings
        </button>
        <button
          type="button"
          onClick={() => onAction("Your sample storefront is ready to preview.")}
          className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-canvas hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Preview shop
        </button>
      </div>
    </section>
  );
}

function CartPanel({ onAction }: { onAction: (message: string) => void }) {
  const items = [
    ["Miniket Rice · 5 kg", "Narsingdi Bazar", "৳445"],
    ["Masoor Dal · 1 kg", "Mayer Doa Store", "৳135"],
    ["Farm Fresh Eggs · 12 pcs", "Narayanganj Dairy & Foods", "৳155"],
  ];

  return (
    <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.7fr)]">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
        <div className="mb-4 border-b border-border pb-4">
          <h2 className="font-display text-base font-bold text-ink">Your sample basket</h2>
          <p className="mt-1 text-xs text-ink-subtle">3 items from 3 neighborhood shops</p>
        </div>
        <ul className="divide-y divide-border/70">
          {items.map(([name, shop, price]) => (
            <li key={name} className="flex items-center gap-3 py-4">
              <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-ink">
                <Icon name="box" className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-ink">{name}</span>
                <span className="mt-1 block truncate text-xs text-ink-subtle">{shop}</span>
              </span>
              <span className="text-sm font-bold text-ink">{price}</span>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
        <h2 className="font-display text-base font-bold text-ink">Basket summary</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-3 text-ink-muted">
            <dt>Subtotal</dt><dd>৳735</dd>
          </div>
          <div className="flex justify-between gap-3 text-ink-muted">
            <dt>Delivery</dt><dd>৳30</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-border pt-3 font-bold text-ink">
            <dt>Total</dt><dd>৳765</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => onAction("Checkout is a demo action. No order has been placed.")}
          className="mt-5 h-11 w-full rounded-xl bg-primary px-4 text-sm font-bold text-canvas transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Continue to checkout
        </button>
        <p className="mt-3 text-center text-[10px] leading-4 text-ink-subtle">
          Sample cart only. Checkout is not connected to a payment service.
        </p>
      </aside>
    </section>
  );
}

function ProfilePanel({
  role,
  name,
  email,
  onAction,
}: {
  role: DashboardRole;
  name: string;
  email: string;
  onAction: (message: string) => void;
}) {
  const roleLabel = DASHBOARD_ROLES.find((item) => item.id === role)?.label;
  return (
    <section className="max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-6">
        <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-2xl bg-primary-soft font-display text-xl font-bold text-primary-ink">
          {name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-ink">{name}</h2>
          <p className="mt-1 text-sm text-ink-muted">{email}</p>
          <span className="mt-2 inline-flex rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary-ink">
            {roleLabel} demo profile
          </span>
        </div>
      </div>
      <dl className="divide-y divide-border/70">
        {[
          ["Full name", name],
          ["Email address", email],
          ["Dashboard role", roleLabel ?? "Customer"],
          ["Account status", "Preview profile"],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-2 py-4">
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="text-sm font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onAction("Profile editing is not connected in this demo.")}
          className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-canvas hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Edit profile
        </button>
        <Link
          href="/profile"
          className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-semibold text-ink-muted hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Account profile
        </Link>
      </div>
    </section>
  );
}
