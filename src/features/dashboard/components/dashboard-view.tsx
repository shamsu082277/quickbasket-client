"use client";

import Link from "next/link";
import { ROUTES } from "@/constants";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useAuth } from "@/features/auth/context/auth-provider";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import { useCart } from "@/features/cart/context/cart-provider";
import { DASHBOARD_NAV, DASHBOARD_ROLE_LABELS, type DashboardRole } from "@/features/dashboard/data/dashboard-data";
import {
  addressApi,
  analyticsApi,
  authApi,
  categoryApi,
  orderApi,
  paymentApi,
  productApi,
  shopApi,
  type ApiAddress,
  type ApiCategory,
  type ApiOrder,
  type ApiPayment,
  type ApiProduct,
  type ApiShop,
  type ApiUser,
  type DashboardData,
} from "@/services";
import { formatCurrency } from "@/lib";

interface DashboardRecord {
  id: string;
  name: string;
  subtitle: string;
  detail: string;
  status: string;
  value: string;
  actionLabel?: string;
  secondaryActionLabel?: string;
}

const PAYMENT_STATUS_FILTERS = [
  "all",
  "pending",
  "paid",
  "failed",
  "cancelled",
  "refunded",
] as const;

interface DashboardSnapshot {
  analytics: DashboardData | null;
  orders: ApiOrder[];
  products: ApiProduct[];
  categories: ApiCategory[];
  shops: ApiShop[];
  customers: ApiUser[];
  managers: ApiUser[];
  payments: ApiPayment[];
  addresses: ApiAddress[];
}

const EMPTY_SNAPSHOT: DashboardSnapshot = {
  analytics: null,
  orders: [],
  products: [],
  categories: [],
  shops: [],
  customers: [],
  managers: [],
  payments: [],
  addresses: [],
};

const NEXT_ORDER_STATUS: Partial<Record<ApiOrder["status"], ApiOrder["status"]>> = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "ready_for_delivery",
  ready_for_delivery: "out_for_delivery",
  out_for_delivery: "delivered",
};

const ICON_MARKS: Record<string, string> = {
  grid: "G",
  users: "U",
  "store-users": "M",
  store: "S",
  category: "C",
  receipt: "R",
  user: "P",
  box: "B",
  plus: "+",
  inventory: "I",
  cart: "C",
};

function displayStatus(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function makeRecord(
  id: string,
  name: string,
  subtitle: string,
  detail: string,
  status: string,
  value: string,
  actionLabel?: string,
  secondaryActionLabel?: string,
): DashboardRecord {
  return {
    id,
    name,
    subtitle,
    detail,
    status: displayStatus(status),
    value,
    actionLabel,
    secondaryActionLabel,
  };
}

function recordsForSection(
  role: DashboardRole,
  section: string,
  data: DashboardSnapshot,
  shopId: string | null,
): DashboardRecord[] {
  if (role === "admin") {
    if (section === "Manage customers") {
      return data.customers.map((customer) =>
        makeRecord(
          customer.id,
          customer.name,
          customer.email,
          "Customer account",
          customer.accountStatus,
          customer.id.slice(-6),
        ),
      );
    }
    if (section === "Manage store managers") {
      return data.managers.map((manager) =>
        makeRecord(
          manager.id,
          manager.name,
          manager.email,
          "Store manager application",
          manager.accountStatus,
          manager.id.slice(-6),
          manager.accountStatus === "pending_verification" ? "Approve" : undefined,
        ),
      );
    }
    if (section === "Manage shops") {
      return data.shops.map((shop) =>
        makeRecord(
          shop.id,
          shop.name,
          [shop.area, shop.city ?? shop.locality].filter(Boolean).join(", "),
          shop.address,
          shop.availability,
          shop.minimumOrder === undefined ? "No minimum" : `Minimum ${formatCurrency(Math.round(shop.minimumOrder * 100))}`,
          "Toggle availability",
        ),
      );
    }
    if (section === "Manage categories") {
      return data.categories.map((category) =>
        makeRecord(
          category.id,
          category.name,
          category.slug,
          category.description ?? "Marketplace category",
          "Active",
          `${category.productCount ?? 0} products`,
          "Deactivate",
        ),
      );
    }
    if (section === "Manage orders") {
      return data.orders.map((order) =>
        makeRecord(
          order.id,
          order.orderNumber,
          `${order.deliveryAddress.recipientName} · ${order.paymentMethod.replaceAll("_", " ")}`,
          `${order.items.length} items · ${order.deliveryAddress.locality} · Delivery ${formatCurrency(Math.round(order.deliveryFee * 100))}`,
          `${order.status} · Payment ${order.paymentStatus ?? "pending"}`,
          formatCurrency(Math.round(order.total * 100)),
        ),
      );
    }
    if (section === "Manage transactions") {
      return data.payments.map((payment) =>
        makeRecord(
          payment.id,
          payment.orderNumber ?? payment.transactionId ?? payment.id,
          `Order status: ${displayStatus(payment.orderStatus ?? "unknown")} · ${payment.method.replaceAll("_", " ")}`,
          `${payment.attemptsCount ?? 0} attempt(s)${payment.transactionId ? ` · ${payment.transactionId}` : ""}`,
          payment.status,
          formatCurrency(Math.round(payment.amount * 100)),
        ),
      );
    }
  }

  if (role === "store-manager") {
    if (section === "Manage Products" || section === "Inventory") {
      return data.products.map((product) =>
        makeRecord(
          product.id,
          product.name,
          product.category.name,
          product.unit,
          !product.isAvailable ? "Unavailable" : product.stockQuantity <= 5 ? "Low stock" : "In stock",
          `${product.stockQuantity} units · ${formatCurrency(Math.round((product.discountedPrice ?? product.price) * 100))}`,
          section === "Inventory" ? "Add one unit" : "Deactivate",
        ),
      );
    }
    if (section === "Manage Orders") {
      return data.orders
        .filter((order) => !shopId || order.shopId === shopId)
        .map((order) =>
          makeRecord(
            order.id,
            order.orderNumber,
            order.deliveryAddress.recipientName,
            `${order.items.length} items · ${order.deliveryAddress.locality}`,
            `${order.status} · Payment ${order.paymentStatus ?? "pending"}`,
            formatCurrency(Math.round(order.total * 100)),
            NEXT_ORDER_STATUS[order.status] ? "Advance status" : undefined,
          ),
        );
    }
  }

  if (role === "customer" && section === "My Orders") {
    return data.orders.map((order) => {
      const paymentStatus = order.paymentStatus ?? "pending";
      const canPayCard =
        order.paymentMethod === "card" &&
        order.status !== "cancelled" &&
        order.status !== "delivered" &&
        paymentStatus !== "paid";
      const canCancel = order.status === "pending" && paymentStatus !== "paid";
      return makeRecord(
        order.id,
        order.orderNumber,
        order.deliveryAddress.streetAddress,
        `${order.items.length} items · ${order.deliveryAddress.locality} · Delivery ${formatCurrency(Math.round(order.deliveryFee * 100))}`,
        `${order.status} · Payment ${paymentStatus}`,
        formatCurrency(Math.round(order.total * 100)),
        canPayCard ? "Pay now" : canCancel ? "Cancel order" : undefined,
        canPayCard && canCancel ? "Cancel order" : undefined,
      );
    });
  }
  if (role === "customer" && section === "Payments") {
    return data.payments.map((payment) =>
      makeRecord(
        payment.id,
        payment.orderNumber ?? payment.orderId,
        `${payment.method.replaceAll("_", " ")} · Order ${displayStatus(payment.orderStatus ?? "pending")}`,
        `${payment.attemptsCount ?? 0} attempt(s)${payment.transactionId ? ` · ${payment.transactionId}` : ""}`,
        payment.status,
        formatCurrency(Math.round(payment.amount * 100)),
        payment.status !== "paid" &&
          payment.status !== "refunded" &&
          payment.method === "card" &&
          payment.orderStatus !== "cancelled"
          ? "Retry payment"
          : undefined,
      ),
    );
  }
  return [];
}

export function DashboardView({ initialSection = "Overview" }: { initialSection?: string }) {
  const { user, isLoading: authLoading, logout, updateProfile } = useAuth();
  const { items: cartItems, itemCount } = useCart();
  const [section, setSection] = useState(initialSection);
  const [search, setSearch] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] =
    useState<(typeof PAYMENT_STATUS_FILTERS)[number]>("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState("");
  const [reloadId, setReloadId] = useState(0);
  const [data, setData] = useState<DashboardSnapshot>(EMPTY_SNAPSHOT);
  const [shop, setShop] = useState<ApiShop | null>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    categoryId: "",
    description: "",
    price: "",
    unit: "",
    stock: "",
    image: "",
  });
  const [categoryForm, setCategoryForm] = useState({ name: "", slug: "", description: "" });
  const [profileForm, setProfileForm] = useState({ name: user?.name ?? "", email: user?.email ?? "" });
  const [shopForm, setShopForm] = useState({
    name: "",
    address: "",
    city: "",
    area: "",
    locality: "",
    latitude: "",
    longitude: "",
    managerId: "",
  });
  const [formError, setFormError] = useState("");

  const role: DashboardRole | null =
    user?.role === "admin"
      ? "admin"
      : user?.role === "store-manager"
        ? "store-manager"
        : user?.role === "customer"
          ? "customer"
          : null;
  const nav = role ? DASHBOARD_NAV[role] : [];
  const activeSection = nav.some((item) => item.label === section) ? section : "Overview";
  const profileNavItem = nav.find((item) => item.label === "Profile");
  const quickNav = profileNavItem
    ? [...nav.filter((item) => item.label !== "Profile").slice(0, 3), profileNavItem]
    : nav.slice(0, 4);

  const loadData = useCallback(async () => {
    if (!user || !role) return;
    setLoading(true);
    setLoadError("");
    try {
      if (role === "customer") {
        const [analytics, orderPage, addresses, paymentPage] = await Promise.all([
          analyticsApi.customer(),
          orderApi.customerOrders(1, 100),
          addressApi.list(),
          paymentApi.myHistory(1, 100),
        ]);
        setData({
          ...EMPTY_SNAPSHOT,
          analytics,
          orders: orderPage.orders,
          addresses,
          payments: paymentPage.payments,
        });
        setShop(null);
      } else if (role === "store-manager") {
        const shops = await shopApi.mine();
        const managedShop = shops[0] ?? null;
        setShop(managedShop);
        if (!managedShop) {
          setData({ ...EMPTY_SNAPSHOT, shops });
        } else {
          const [analytics, orderPage, productPage, categories] = await Promise.all([
            analyticsApi.shop(managedShop.id),
            orderApi.shopOrders(managedShop.id, 1, 100),
            productApi.managed(managedShop.id, 1, 100),
            categoryApi.list(managedShop.id),
          ]);
          setData({
            ...EMPTY_SNAPSHOT,
            analytics,
            orders: orderPage.orders,
            products: productPage.products,
            categories,
            shops,
          });
        }
      } else {
        const [analytics, customers, managers, shops, categories, orderPage, payments] = await Promise.all([
          analyticsApi.admin(),
          authApi.customers(),
          authApi.managers(),
          shopApi.adminList(),
          categoryApi.list(),
          orderApi.adminOrders(1, 100),
          paymentApi.adminHistory(1, 100),
        ]);
        setData({
          ...EMPTY_SNAPSHOT,
          analytics,
          customers,
          managers,
          shops,
          categories,
          orders: orderPage.orders,
          payments: payments.payments,
        });
        setShop(null);
      }
    } catch (cause) {
      setLoadError(cause instanceof Error ? cause.message : "Dashboard data could not be loaded.");
      setData(EMPTY_SNAPSHOT);
    } finally {
      setLoading(false);
    }
  }, [role, user]);

  useEffect(() => {
    if (authLoading) return;
    if (user && role) void loadData();
    else setLoading(false);
  }, [authLoading, user, role, loadData, reloadId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    setProfileForm({ name: user?.name ?? "", email: user?.email ?? "" });
  }, [user?.name, user?.email]);

  const records = useMemo(() => {
    if (!role) return [];
    let result = recordsForSection(role, activeSection, data, shop?.id ?? null);
    if (
      (activeSection === "Manage transactions" || activeSection === "Payments") &&
      paymentStatusFilter !== "all"
    ) {
      result = result.filter(
        (record) => record.status.toLowerCase() === paymentStatusFilter,
      );
    }
    const query = search.trim().toLowerCase();
    return query
      ? result.filter((record) =>
          [record.id, record.name, record.subtitle, record.detail, record.status]
            .join(" ")
            .toLowerCase()
            .includes(query),
        )
      : result;
  }, [role, activeSection, data, shop?.id, paymentStatusFilter, search]);

  const stats = useMemo(() => {
    const summary = data.analytics?.summary;
    if (!role || !summary) return [];
    if (role === "admin") {
      return [
        { label: "Orders", value: summary.orderCount.toLocaleString(), icon: "receipt" },
        { label: "Active shops", value: data.shops.filter((item) => item.availability === "open").length.toLocaleString(), icon: "store" },
        { label: "Customers", value: data.customers.length.toLocaleString(), icon: "users" },
        { label: "Order value", value: formatCurrency(Math.round(summary.orderValue * 100)), icon: "chart" },
      ];
    }
    if (role === "store-manager") {
      return [
        { label: "Orders", value: summary.orderCount.toLocaleString(), icon: "receipt" },
        { label: "Products", value: data.products.length.toLocaleString(), icon: "box" },
        { label: "Low-stock products", value: (summary.lowStockProductCount ?? 0).toLocaleString(), icon: "inventory" },
        { label: "Delivered sales", value: formatCurrency(Math.round(summary.deliveredOrderValue * 100)), icon: "chart" },
      ];
    }
    return [
      { label: "Orders placed", value: summary.orderCount.toLocaleString(), icon: "receipt" },
      { label: "In progress", value: data.orders.filter((order) => !["delivered", "cancelled"].includes(order.status)).length.toLocaleString(), icon: "delivery" },
      { label: "Saved addresses", value: data.addresses.length.toLocaleString(), icon: "store" },
      { label: "Delivered total", value: formatCurrency(Math.round(summary.deliveredOrderValue * 100)), icon: "chart" },
    ];
  }, [role, data]);

  async function handleRecordAction(record: DashboardRecord, action = record.actionLabel) {
    if (!role || !action) return;
    try {
      if (role === "admin" && activeSection === "Manage store managers") {
        await authApi.approveManager(record.id);
        setToast(`${record.name} was approved as a store manager.`);
      } else if (role === "admin" && activeSection === "Manage shops") {
        const currentShop = data.shops.find((item) => item.id === record.id);
        if (!currentShop) return;
        const availability = currentShop.availability === "open" ? "closed" : "open";
        await shopApi.updateAvailability(currentShop.id, availability);
        setToast(`${currentShop.name} availability updated.`);
      } else if (role === "admin" && activeSection === "Manage categories") {
        await categoryApi.deactivate(record.id);
        setToast(`${record.name} was deactivated.`);
      } else if (role === "store-manager" && activeSection === "Manage Orders") {
        const order = data.orders.find((item) => item.id === record.id);
        const nextStatus = order ? NEXT_ORDER_STATUS[order.status] : undefined;
        if (!nextStatus) return;
        await orderApi.updateStatus(record.id, nextStatus);
        setToast(`${record.name} updated to ${displayStatus(nextStatus)}.`);
      } else if (role === "store-manager" && activeSection === "Inventory") {
        const product = data.products.find((item) => item.id === record.id);
        if (!product) return;
        await productApi.updateStock(product.id, product.stockQuantity + 1);
        setToast(`${product.name} inventory increased by one.`);
      } else if (role === "store-manager" && activeSection === "Manage Products") {
        await productApi.deactivate(record.id);
        setToast(`${record.name} was removed from the catalogue.`);
      } else if (role === "customer" && activeSection === "My Orders") {
        if (action === "Pay now") {
          const payment = await paymentApi.initiate(record.id);
          window.location.assign(payment.checkoutUrl);
          return;
        }
        await orderApi.cancel(record.id);
        setToast(`${record.name} was cancelled.`);
      } else if (role === "customer" && activeSection === "Payments") {
        const paymentRow = data.payments.find((item) => item.id === record.id);
        if (!paymentRow) return;
        const payment = await paymentApi.initiate(paymentRow.orderId);
        window.location.assign(payment.checkoutUrl);
        return;
      }
      setReloadId((current) => current + 1);
    } catch (cause) {
      setToast(cause instanceof Error ? cause.message : "The requested action failed.");
    }
  }

  async function handleAddProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!shop) {
      setFormError("No shop is assigned to this manager account.");
      return;
    }
    const price = Number(productForm.price);
    const stock = Number(productForm.stock);
    if (!productForm.name.trim() || !productForm.categoryId || !productForm.unit.trim() || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
      setFormError("Enter a product name, category, unit, positive price, and whole-number stock.");
      return;
    }
    try {
      await productApi.create(shop.id, {
        categoryId: productForm.categoryId,
        name: productForm.name.trim(),
        description: productForm.description.trim() || undefined,
        price,
        unit: productForm.unit.trim(),
        stockQuantity: stock,
        image: productForm.image.trim() || undefined,
      });
      setProductForm({ name: "", categoryId: "", description: "", price: "", unit: "", stock: "", image: "" });
      setToast("Product added to your shop catalogue.");
      setSection("Manage Products");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Product could not be saved.");
    }
  }

  async function handleCreateCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const slug = categoryForm.slug.trim() || categoryForm.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    try {
      await categoryApi.create({
        name: categoryForm.name.trim(),
        slug,
        description: categoryForm.description.trim() || undefined,
      });
      setCategoryForm({ name: "", slug: "", description: "" });
      setToast("Category created.");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Category could not be created.");
    }
  }

  async function handleCreateShop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const latitude = Number(shopForm.latitude);
    const longitude = Number(shopForm.longitude);
    if (!shopForm.name.trim() || !shopForm.address.trim() || !shopForm.locality.trim() || !Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      setFormError("Provide the shop name, address, locality, and valid GPS coordinates.");
      return;
    }
    try {
      await shopApi.create({
        name: shopForm.name.trim(),
        address: shopForm.address.trim(),
        locality: shopForm.locality.trim(),
        localityType: "city",
        ...(shopForm.city.trim() ? { city: shopForm.city.trim() } : {}),
        ...(shopForm.area.trim() ? { area: shopForm.area.trim() } : {}),
        location: { type: "Point", coordinates: [longitude, latitude] },
        openingHours: [],
        estimatedPreparationMinutes: 20,
        ...(role === "admin" && shopForm.managerId ? { managerId: shopForm.managerId } : {}),
      });
      setShopForm({ name: "", address: "", city: "", area: "", locality: "", latitude: "", longitude: "", managerId: "" });
      setToast("Shop registered. Its availability starts closed until a manager opens it.");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Shop could not be registered.");
    }
  }

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await updateProfile({ name: profileForm.name.trim(), email: profileForm.email.trim() });
    setToast(result.message);
  }

  function chooseSection(nextSection: string) {
    setSection(nextSection);
    setSearch("");
    setFormError("");
    setMenuOpen(false);
  }

  if (authLoading || loading && !user) {
    return <div role="status" className="grid min-h-screen place-items-center bg-canvas text-sm text-ink-muted">Loading QuickBasket account...</div>;
  }

  if (!user || !role) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas px-4 text-ink">
        <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-7 text-center shadow-xs">
          <h1 className="font-display text-2xl font-bold">Sign in to your dashboard</h1>
          <p className="mt-2 text-sm text-ink-muted">Dashboard information is loaded from your authenticated QuickBasket account.</p>
          <Link href={`${ROUTES.login}?next=${encodeURIComponent(ROUTES.dashboard)}`} className="mt-5 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas">Sign in</Link>
        </section>
      </main>
    );
  }

  const roleLabel = DASHBOARD_ROLE_LABELS[role];
  const tableSection = !["Overview", "Profile", "My Shop", "Add Product", "Cart"].includes(activeSection);
  const overviewRecords = recordsForSection(
    role,
    role === "customer" ? "My Orders" : role === "store-manager" ? "Manage Orders" : "Manage transactions",
    data,
    shop?.id ?? null,
  ).slice(0, 5).map((record) => ({ ...record, actionLabel: undefined }));

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas text-ink">
      <div className="flex min-h-screen">
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-border bg-surface lg:flex">
          <BrandMark />
          <div className="mx-4 mt-7 rounded-2xl bg-primary-soft/65 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary-ink">QuickBasket workspace</p>
            <p className="mt-2 text-sm font-bold text-ink">{roleLabel}</p>
            <p className="mt-1 truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <DashboardNavigation role={role} section={activeSection} onChoose={chooseSection} />
          <div className="m-4 rounded-2xl border border-border bg-canvas p-4">
            <p className="text-xs font-semibold text-ink">Need a hand?</p>
            <Link href="/" className="mt-2 inline-flex text-xs font-bold text-primary-ink hover:underline">Visit storefront ↗</Link>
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
                  {menuOpen ? "×" : "☰"}
                </button>
                <div className="min-w-0">
                  <p className="truncate text-xs text-ink-subtle">QuickBasket workspace</p>
                  <p className="truncate text-sm font-bold sm:text-base">{activeSection}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <label className="hidden h-10 w-52 items-center rounded-xl border border-border bg-canvas px-3 xl:flex">
                  <span className="sr-only">Search this dashboard</span>
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-subtle" />
                </label>
                <ThemeToggle />
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-bold">{user.name}</p>
                  <p className="mt-0.5 text-[10px] text-ink-subtle">{roleLabel}</p>
                </div>
                <button type="button" onClick={() => void logout().catch((cause: unknown) => setToast(cause instanceof Error ? cause.message : "Sign-out failed."))} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-ink-muted hover:bg-canvas">Sign out</button>
              </div>
            </div>
          </header>

          {menuOpen && (
            <div className="fixed inset-0 z-20 bg-ink/25 pt-[72px] lg:hidden">
              <nav aria-label={`${roleLabel} mobile dashboard`} className="max-h-[calc(100vh-72px)] overflow-y-auto border-b border-border bg-surface px-3 pb-4 shadow-elevated">
                <DashboardNavigation role={role} section={activeSection} onChoose={chooseSection} />
                <Link href="/" className="mt-2 flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-primary-ink">Visit storefront</Link>
              </nav>
            </div>
          )}

          <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-28 pt-6 sm:px-7 sm:pt-8 lg:px-9 lg:pb-10">
            <div className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-xs font-semibold text-ink-subtle">Your neighborhood marketplace</p>
                <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {activeSection === "Overview" ? `Welcome, ${user.name.split(" ")[0]}` : activeSection}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
                  {activeSection === "Overview"
                    ? "Current account, order and shop information from QuickBasket."
                    : `Manage ${activeSection.toLowerCase()} using data from the QuickBasket API.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="relative min-w-[150px] flex-1 xl:hidden">
                  <span className="sr-only">Search dashboard data</span>
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search this view" className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none placeholder:text-ink-subtle focus:border-primary focus:ring-2 focus:ring-ring/20" />
                </label>
                <button type="button" onClick={() => setReloadId((current) => current + 1)} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm font-semibold text-ink-muted hover:bg-surface-muted disabled:opacity-60">
                  <span aria-hidden="true" className={loading ? "animate-spin" : ""}>↻</span>
                  {loading ? "Loading" : "Refresh"}
                </button>
                {role === "store-manager" && activeSection === "Manage Products" && (
                  <button type="button" onClick={() => chooseSection("Add Product")} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-canvas hover:bg-primary-hover">
                    <span aria-hidden="true">+</span> Add product
                  </button>
                )}
              </div>
            </div>

            {loadError && (
              <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
                <span>Dashboard API error: {loadError}</span>
                <button type="button" onClick={() => setReloadId((current) => current + 1)} className="font-semibold underline">Retry</button>
              </div>
            )}

            {loading ? (
              <DashboardSkeleton />
            ) : activeSection === "Overview" ? (
              <Overview
                role={role}
                stats={stats}
                recentRecords={overviewRecords}
                onNavigate={chooseSection}
                onAction={handleRecordAction}
              />
            ) : tableSection ? (
              <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
                {role === "admin" && activeSection === "Manage categories" && (
                  <form onSubmit={handleCreateCategory} className="grid gap-3 border-b border-border p-5 sm:grid-cols-4">
                    <input aria-label="Category name" value={categoryForm.name} onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))} placeholder="Category name" required className="h-10 rounded-lg border border-border bg-canvas px-3 text-sm" />
                    <input aria-label="Category slug" value={categoryForm.slug} onChange={(event) => setCategoryForm((current) => ({ ...current, slug: event.target.value }))} placeholder="Slug (optional)" className="h-10 rounded-lg border border-border bg-canvas px-3 text-sm" />
                    <input aria-label="Category description" value={categoryForm.description} onChange={(event) => setCategoryForm((current) => ({ ...current, description: event.target.value }))} placeholder="Description" className="h-10 rounded-lg border border-border bg-canvas px-3 text-sm" />
                    <button className="h-10 rounded-lg bg-primary px-3 text-sm font-semibold text-canvas">Add category</button>
                  </form>
                )}
                {role === "admin" && activeSection === "Manage shops" && (
                  <ShopRegistrationForm form={shopForm} setForm={setShopForm} managers={data.managers.filter((manager) => manager.accountStatus === "active")} error={formError} onSubmit={handleCreateShop} />
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5">
                  <div>
                    <h2 className="font-display text-base font-bold">{activeSection}</h2>
                    <p className="mt-1 text-xs text-ink-subtle">{records.length} live {records.length === 1 ? "record" : "records"}</p>
                  </div>
                  {(activeSection === "Manage transactions" || activeSection === "Payments") && (
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter transactions by status">
                      {PAYMENT_STATUS_FILTERS.map((statusOption) => (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => setPaymentStatusFilter(statusOption)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                            paymentStatusFilter === statusOption
                              ? "bg-primary text-canvas"
                              : "border border-border bg-canvas text-ink-muted hover:text-ink"
                          }`}
                        >
                          {statusOption}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {formError && (activeSection === "Manage categories" || activeSection === "Manage shops") && <p role="alert" className="px-5 py-2 text-sm text-danger">{formError}</p>}
                {records.length > 0 ? (
                  <DashboardTable
                    rows={records}
                    onAction={(record, action) => void handleRecordAction(record, action)}
                  />
                ) : (
                  <EmptyState
                    title={search ? "No matching records" : "Nothing here yet"}
                    description={search ? "Try another search term." : "No live records are available for this view."}
                    onClear={search ? () => setSearch("") : undefined}
                  />
                )}
              </section>
            ) : activeSection === "Add Product" && role === "store-manager" ? (
              <AddProductForm
                form={productForm}
                categories={data.categories}
                error={formError}
                setForm={setProductForm}
                onSubmit={handleAddProduct}
              />
            ) : activeSection === "My Shop" && role === "store-manager" ? (
              shop ? (
                <ShopPanel
                  shop={shop}
                  onToggle={() => {
                    const nextAvailability = shop.availability === "open" ? "closed" : "open";
                    void shopApi.updateAvailability(shop.id, nextAvailability)
                      .then(() => {
                        setToast(`Shop is now ${nextAvailability}.`);
                        setReloadId((current) => current + 1);
                      })
                      .catch((cause: unknown) => setToast(cause instanceof Error ? cause.message : "Shop availability update failed."));
                  }}
                />
              ) : (
                <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
                  <div className="p-5">
                    <h2 className="font-display text-lg font-bold">Register your shop</h2>
                    <p className="mt-1 text-sm text-ink-muted">Your manager account can register a shop. It starts closed until you choose to open it.</p>
                  </div>
                  <ShopRegistrationForm form={shopForm} setForm={setShopForm} managers={[]} error={formError} onSubmit={handleCreateShop} />
                </section>
              )
            ) : activeSection === "Cart" && role === "customer" ? (
              <CartPanel items={cartItems} itemCount={itemCount} />
            ) : activeSection === "Profile" ? (
              <ProfilePanel
                name={profileForm.name}
                email={profileForm.email}
                role={role}
                setForm={setProfileForm}
                onSubmit={handleProfileSave}
              />
            ) : null}
          </main>
        </div>
      </div>

      <nav aria-label="Quick dashboard navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-surface/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur lg:hidden">
        {quickNav.map((item) => {
          const className = `min-h-12 rounded-lg text-[10px] font-semibold ${activeSection === item.label ? "text-primary-ink" : "text-ink-subtle"}`;
          const content = (
            <>
              <span className="flex h-5 items-center justify-center text-base" aria-hidden="true">
                <DashboardNavIcon icon={item.icon} />
              </span>
              {item.label}
            </>
          );

          return item.label === "Profile" ? (
            <Link key={item.label} href={ROUTES.profile} className={className}>
              {content}
            </Link>
          ) : (
            <button key={item.label} type="button" onClick={() => chooseSection(item.label)} aria-current={activeSection === item.label ? "page" : undefined} className={className}>
              {content}
            </button>
          );
        })}
      </nav>

      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-24 left-1/2 z-50 max-w-lg -translate-x-1/2 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ink shadow-elevated lg:bottom-6">
          {toast}
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast("")} className="ml-3 font-bold">×</button>
        </div>
      )}
    </div>
  );
}

function BrandMark() {
  return (
    <Link href="/" aria-label="QuickBasket home" className="flex h-[72px] items-center gap-3 border-b border-border px-6">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-xs font-bold text-canvas" aria-hidden="true">QB</span>
      <span><span className="block font-display text-base font-extrabold">quickbasket</span><span className="mt-0.5 block text-[10px] font-medium text-ink-subtle">LOCAL, FRESH, CLOSE</span></span>
    </Link>
  );
}

function DashboardNavigation({
  role,
  section,
  onChoose,
}: {
  role: DashboardRole;
  section: string;
  onChoose: (section: string) => void;
}) {
  return (
    <nav aria-label={`${DASHBOARD_ROLE_LABELS[role]} dashboard`} className="mt-7 flex-1 px-3">
      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-subtle">Menu</p>
      <ul className="space-y-1">
        {DASHBOARD_NAV[role].map((item) => (
          <li key={item.label} className="list-none">
            {item.label === "Profile" ? (
              <Link href={ROUTES.profile} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-ink-muted hover:bg-canvas hover:text-ink">
                <span className="flex w-5 justify-center" aria-hidden="true">
                  <DashboardNavIcon icon={item.icon} />
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            ) : (
              <button type="button" aria-current={section === item.label ? "page" : undefined} onClick={() => onChoose(item.label)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold ${section === item.label ? "bg-primary-soft text-primary-ink" : "text-ink-muted hover:bg-canvas hover:text-ink"}`}>
                <span className="flex w-5 justify-center" aria-hidden="true">
                  <DashboardNavIcon icon={item.icon} />
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DashboardNavIcon({ icon }: { icon: string }) {
  if (icon === "user") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    );
  }
  return ICON_MARKS[icon] ?? "•";
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard data" className="animate-pulse space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-32 rounded-2xl bg-surface-muted" />)}</div>
      <div className="h-72 rounded-2xl bg-surface-muted" />
      <span className="sr-only">Loading live dashboard data</span>
    </div>
  );
}

function Overview({
  role,
  stats,
  recentRecords,
  onNavigate,
  onAction,
}: {
  role: DashboardRole;
  stats: { label: string; value: string; icon: string }[];
  recentRecords: DashboardRecord[];
  onNavigate: (section: string) => void;
  onAction: (record: DashboardRecord) => void;
}) {
  return (
    <div className="space-y-6">
      <section aria-label="Summary statistics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-ink-muted">{stat.label}</p>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary-ink" aria-hidden="true">{ICON_MARKS[stat.icon] ?? "•"}</span>
            </div>
            <p className="mt-4 font-display text-2xl font-bold tracking-tight">{stat.value}</p>
          </article>
        ))}
      </section>
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-base font-bold">{role === "customer" ? "Recent orders" : "Recent activity"}</h2>
            <p className="mt-1 text-xs text-ink-subtle">Latest records returned by QuickBasket.</p>
          </div>
          <button type="button" onClick={() => onNavigate(role === "customer" ? "My Orders" : role === "admin" ? "Manage transactions" : "Manage Orders")} className="text-xs font-bold text-primary-ink hover:underline">View all →</button>
        </div>
        {recentRecords.length ? <DashboardTable rows={recentRecords} onAction={onAction} /> : <EmptyState title="No activity yet" description="New orders and account activity will appear here." />}
      </section>
    </div>
  );
}

function DashboardTable({
  rows,
  onAction,
}: {
  rows: DashboardRecord[];
  onAction: (record: DashboardRecord, action?: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] border-collapse text-left">
        <caption className="sr-only">QuickBasket account records</caption>
        <thead><tr className="border-b border-border bg-surface-muted/45">
          {["Name", "Details", "Status", "Summary", "Actions"].map((heading) => <th key={heading} scope="col" className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-subtle">{heading}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-border/70">
          {rows.map((row) => (
            <tr key={row.id} className="transition-colors hover:bg-canvas/65">
              <th scope="row" className="px-5 py-4 font-medium">
                <span className="block text-sm font-semibold text-ink">{row.name}</span>
                <span className="mt-1 block text-xs text-ink-subtle">{row.subtitle}</span>
              </th>
              <td className="px-5 py-4 text-sm text-ink-muted"><span className="block">{row.detail}</span><span className="mt-1 block text-xs text-ink-subtle">{row.id}</span></td>
              <td className="px-5 py-4"><StatusPill status={row.status} /></td>
              <td className="px-5 py-4 text-sm font-semibold text-ink">{row.value}</td>
              <td className="px-5 py-4 text-right">
                <div className="flex flex-wrap justify-end gap-2">
                  {row.actionLabel && (
                    <button type="button" onClick={() => onAction(row, row.actionLabel)} aria-label={`${row.actionLabel}: ${row.name}`} className="rounded-lg border border-border px-2.5 py-2 text-xs font-semibold text-primary-ink hover:bg-primary-soft">{row.actionLabel}</button>
                  )}
                  {row.secondaryActionLabel && (
                    <button type="button" onClick={() => onAction(row, row.secondaryActionLabel)} aria-label={`${row.secondaryActionLabel}: ${row.name}`} className="rounded-lg border border-border px-2.5 py-2 text-xs font-semibold text-danger hover:bg-danger-soft">{row.secondaryActionLabel}</button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone = /failed/i.test(status)
    ? "bg-danger-soft text-danger"
    : /cancelled|suspended/i.test(status)
      ? "bg-danger-soft text-danger"
      : /refunded/i.test(status)
        ? "bg-surface-muted text-ink-muted"
        : /pending|low stock|processing|preparing/i.test(status)
          ? "bg-warning-soft text-warning"
          : /delivered|paid|open|active|confirmed|ready|approved|in stock/i.test(status)
            ? "bg-success-soft text-success"
            : "bg-surface-muted text-ink-muted";
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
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
    <div className="grid min-h-56 place-items-center px-6 py-12 text-center">
      <div className="max-w-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary-ink" aria-hidden="true">□</span>
        <h3 className="mt-4 font-display text-base font-bold">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
        {onClear && <button type="button" onClick={onClear} className="mt-4 text-sm font-bold text-primary-ink hover:underline">Clear search</button>}
      </div>
    </div>
  );
}

function AddProductForm({
  form,
  categories,
  error,
  setForm,
  onSubmit,
}: {
  form: { name: string; categoryId: string; description: string; price: string; unit: string; stock: string; image: string };
  categories: ApiCategory[];
  error: string;
  setForm: (update: (current: typeof form) => typeof form) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const inputClass = "mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-ring/20";
  return (
    <section className="max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-7">
      <h2 className="font-display text-lg font-bold">Product details</h2>
      <p className="mt-1 text-sm text-ink-muted">This product is saved to your assigned shop and validated by the backend.</p>
      <form className="mt-6 space-y-5" onSubmit={onSubmit}>
        <label className="block text-sm font-semibold">Product name<input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required minLength={2} maxLength={150} className={inputClass} /></label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Category<select value={form.categoryId} onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))} required className={inputClass}><option value="">Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label className="block text-sm font-semibold">Unit<input value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} required placeholder="1 kg" className={inputClass} /></label>
          <label className="block text-sm font-semibold">Price (BDT)<input type="number" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} required min="0.01" step="0.01" className={inputClass} /></label>
          <label className="block text-sm font-semibold">Initial stock<input type="number" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} required min="0" step="1" className={inputClass} /></label>
        </div>
        <label className="block text-sm font-semibold">Description<textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} maxLength={3000} rows={3} className={`${inputClass} h-auto py-3`} /></label>
        <label className="block text-sm font-semibold">Product image URL (optional)<input type="url" value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} className={inputClass} /></label>
        {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={!categories.length} className="h-11 rounded-xl bg-primary px-5 text-sm font-bold text-canvas hover:bg-primary-hover disabled:opacity-50">Save product</button>
        {!categories.length && <p className="mt-2 text-xs text-ink-subtle">An administrator must add a category before products can be created.</p>}
      </form>
    </section>
  );
}

function ShopRegistrationForm({
  form,
  setForm,
  managers,
  error,
  onSubmit,
}: {
  form: { name: string; address: string; city: string; area: string; locality: string; latitude: string; longitude: string; managerId: string };
  setForm: (update: (current: typeof form) => typeof form) => void;
  managers: ApiUser[];
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const inputClass = "h-10 w-full rounded-lg border border-border bg-canvas px-3 text-sm";
  return (
    <form onSubmit={onSubmit} className="grid gap-3 border-b border-border p-5 sm:grid-cols-2 lg:grid-cols-4">
      <input aria-label="Shop name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Shop name" required className={inputClass} />
      <input aria-label="Street address" value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} placeholder="Street address" required className={inputClass} />
      <input aria-label="Locality" value={form.locality} onChange={(event) => setForm((current) => ({ ...current, locality: event.target.value }))} placeholder="Locality" required className={inputClass} />
      <input aria-label="City" value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} placeholder="City" className={inputClass} />
      <input aria-label="Area" value={form.area} onChange={(event) => setForm((current) => ({ ...current, area: event.target.value }))} placeholder="Area" className={inputClass} />
      <input aria-label="Latitude" type="number" value={form.latitude} onChange={(event) => setForm((current) => ({ ...current, latitude: event.target.value }))} placeholder="Latitude" required min="-90" max="90" step="any" className={inputClass} />
      <input aria-label="Longitude" type="number" value={form.longitude} onChange={(event) => setForm((current) => ({ ...current, longitude: event.target.value }))} placeholder="Longitude" required min="-180" max="180" step="any" className={inputClass} />
      {managers.length > 0 && <select aria-label="Assign manager" value={form.managerId} onChange={(event) => setForm((current) => ({ ...current, managerId: event.target.value }))} required className={inputClass}><option value="">Assign an active manager</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.name} · {manager.email}</option>)}</select>}
      <button className="h-10 rounded-lg bg-primary px-3 text-sm font-semibold text-canvas">Register shop</button>
      {error && <p role="alert" className="text-sm text-danger sm:col-span-2 lg:col-span-4">{error}</p>}
    </form>
  );
}

function ShopPanel({ shop, onToggle }: { shop: ApiShop; onToggle: () => void }) {
  return (
    <section className="max-w-3xl overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
      <div className="bg-primary px-6 py-8 text-canvas sm:px-8">
        <span className="rounded-full bg-canvas/15 px-3 py-1 text-xs font-semibold">{displayStatus(shop.availability)}</span>
        <h2 className="mt-4 font-display text-2xl font-bold">{shop.name}</h2>
        <p className="mt-2 text-sm text-canvas/85">{shop.description ?? shop.address}</p>
      </div>
      <dl className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
        <div><dt className="text-xs font-semibold text-ink-subtle">Location</dt><dd className="mt-2 text-sm font-bold">{[shop.area, shop.city ?? shop.locality].filter(Boolean).join(", ")}</dd></div>
        <div><dt className="text-xs font-semibold text-ink-subtle">Minimum order</dt><dd className="mt-2 text-sm font-bold">{shop.minimumOrder === undefined ? "No minimum" : formatCurrency(Math.round(shop.minimumOrder * 100))}</dd></div>
        <div><dt className="text-xs font-semibold text-ink-subtle">Preparation estimate</dt><dd className="mt-2 text-sm font-bold">{shop.estimatedPreparationMinutes} minutes</dd></div>
        <div><dt className="text-xs font-semibold text-ink-subtle">Address</dt><dd className="mt-2 text-sm font-bold">{shop.address}</dd></div>
      </dl>
      <div className="border-t border-border p-5 sm:px-7">
        <button type="button" onClick={onToggle} className="h-10 rounded-xl border border-border px-4 text-sm font-semibold text-ink hover:bg-canvas">
          {shop.availability === "open" ? "Close shop" : "Open shop"}
        </button>
      </div>
    </section>
  );
}

function CartPanel({ items, itemCount }: { items: ReturnType<typeof useCart>["items"]; itemCount: number }) {
  return (
    <section className="max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <h2 className="font-display text-base font-bold">Your saved cart</h2>
      <p className="mt-1 text-xs text-ink-subtle">{itemCount} items · one shop per order</p>
      {items.length > 0 ? (
        <ul className="mt-4 divide-y divide-border/70">
          {items.map((item) => <li key={item.productId} className="flex items-center justify-between gap-3 py-3"><span className="text-sm font-semibold">{item.name} · {item.unitLabel} × {item.quantity}</span><span className="text-sm font-bold">{formatCurrency(item.unitPriceCents * item.quantity)}</span></li>)}
        </ul>
      ) : <p className="mt-5 text-sm text-ink-muted">Your backend cart is empty.</p>}
      <Link href="/cart" className="mt-5 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-canvas">Open cart</Link>
    </section>
  );
}

function ProfilePanel({
  name,
  email,
  role,
  setForm,
  onSubmit,
}: {
  name: string;
  email: string;
  role: DashboardRole;
  setForm: (update: (current: { name: string; email: string }) => { name: string; email: string }) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="max-w-3xl rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-7">
      <h2 className="font-display text-lg font-bold">Account profile</h2>
      <p className="mt-1 text-sm text-ink-muted">Profile changes are saved to your authenticated account.</p>
      <label className="mt-5 block text-sm font-semibold">Full name<input value={name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required minLength={2} maxLength={100} className="mt-2 h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm" /></label>
      <label className="mt-4 block text-sm font-semibold">Email address<input type="email" value={email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required className="mt-2 h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm" /></label>
      <p className="mt-4 text-xs text-ink-subtle">Account type: {DASHBOARD_ROLE_LABELS[role]}</p>
      <button type="submit" className="mt-5 h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-canvas">Save profile</button>
    </form>
  );
}
