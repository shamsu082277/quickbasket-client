export type DashboardRole = "admin" | "store-manager" | "customer";

export interface DashboardNavItem {
  label: string;
  icon: string;
}

export const DASHBOARD_NAV: Record<DashboardRole, DashboardNavItem[]> = {
  admin: [
    { label: "Overview", icon: "grid" },
    { label: "Manage customers", icon: "users" },
    { label: "Manage store managers", icon: "store-users" },
    { label: "Manage shops", icon: "store" },
    { label: "Manage categories", icon: "category" },
    { label: "Manage orders", icon: "receipt" },
    { label: "Manage transactions", icon: "receipt" },
    { label: "Profile", icon: "user" },
  ],
  "store-manager": [
    { label: "Overview", icon: "grid" },
    { label: "My Shop", icon: "store" },
    { label: "Manage Products", icon: "box" },
    { label: "Add Product", icon: "plus" },
    { label: "Inventory", icon: "inventory" },
    { label: "Manage Orders", icon: "receipt" },
    { label: "Profile", icon: "user" },
  ],
  customer: [
    { label: "Overview", icon: "grid" },
    { label: "My Orders", icon: "receipt" },
    { label: "Payments", icon: "receipt" },
    { label: "Cart", icon: "cart" },
    { label: "Profile", icon: "user" },
  ],
};

export const DASHBOARD_ROLE_LABELS: Record<DashboardRole, string> = {
  admin: "Admin",
  "store-manager": "Store Manager",
  customer: "Customer",
};
