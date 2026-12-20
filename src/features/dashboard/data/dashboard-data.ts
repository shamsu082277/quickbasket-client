export type DashboardRole = "admin" | "store-manager" | "customer";

export interface DashboardNavItem {
  label: string;
  icon: string;
}

export interface DashboardRecord {
  id: string;
  name: string;
  subtitle: string;
  detail: string;
  status: string;
  value: string;
}

export const DASHBOARD_ROLES: {
  id: DashboardRole;
  label: string;
  description: string;
}[] = [
  { id: "admin", label: "Admin", description: "Marketplace overview" },
  {
    id: "store-manager",
    label: "Store manager",
    description: "Your shop workspace",
  },
  { id: "customer", label: "Customer", description: "Your shopping space" },
];

export const DASHBOARD_NAV: Record<DashboardRole, DashboardNavItem[]> = {
  admin: [
    { label: "Overview", icon: "grid" },
    { label: "Manage customers", icon: "users" },
    { label: "Manage store managers", icon: "store-users" },
    { label: "Manage shops", icon: "store" },
    { label: "Manage categories", icon: "category" },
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
    { label: "Cart", icon: "cart" },
    { label: "Profile", icon: "user" },
  ],
};

const ADMIN_RECORDS: Record<string, DashboardRecord[]> = {
  "Manage customers": [
    {
      id: "CU-2081",
      name: "Olivia Chen",
      subtitle: "olivia.chen@example.com",
      detail: "Greenwood",
      status: "Active",
      value: "12 orders",
    },
    {
      id: "CU-2080",
      name: "Marcus Reed",
      subtitle: "marcus.reed@example.com",
      detail: "Maple Corner",
      status: "Active",
      value: "8 orders",
    },
    {
      id: "CU-2079",
      name: "Ava Patel",
      subtitle: "ava.patel@example.com",
      detail: "Oakridge",
      status: "Review",
      value: "3 orders",
    },
  ],
  "Manage store managers": [
    {
      id: "SM-104",
      name: "Jordan Lee",
      subtitle: "jordan@greenleaf.example",
      detail: "Greenleaf Organic Market",
      status: "Verified",
      value: "Since Mar 2025",
    },
    {
      id: "SM-103",
      name: "Mina Torres",
      subtitle: "mina@hearth.example",
      detail: "Hearth & Crumb Bakery",
      status: "Verified",
      value: "Since Feb 2025",
    },
    {
      id: "SM-102",
      name: "Samir Khan",
      subtitle: "samir@harbor.example",
      detail: "Harbor Catch Provisions",
      status: "Pending",
      value: "Applied Jun 12",
    },
  ],
  "Manage shops": [
    {
      id: "SH-318",
      name: "Greenleaf Organic Market",
      subtitle: "Greenwood Ave",
      detail: "Organic grocer",
      status: "Open",
      value: "4.9 rating",
    },
    {
      id: "SH-317",
      name: "Hearth & Crumb Bakery",
      subtitle: "Maple Corner",
      detail: "Neighborhood bakery",
      status: "Open",
      value: "4.8 rating",
    },
    {
      id: "SH-316",
      name: "Harbor Catch Provisions",
      subtitle: "Pier District",
      detail: "Seafood & butcher",
      status: "Review",
      value: "4.7 rating",
    },
  ],
  "Manage categories": [
    {
      id: "CA-018",
      name: "Fresh produce",
      subtitle: "Seasonal fruit and vegetables",
      detail: "24 products",
      status: "Visible",
      value: "8 shops",
    },
    {
      id: "CA-017",
      name: "Bakery & bread",
      subtitle: "Breads and baked goods",
      detail: "16 products",
      status: "Visible",
      value: "5 shops",
    },
    {
      id: "CA-016",
      name: "Dairy & eggs",
      subtitle: "Local dairy and farm eggs",
      detail: "19 products",
      status: "Visible",
      value: "6 shops",
    },
  ],
  "Manage transactions": [
    {
      id: "TX-9842",
      name: "Order #QB-2841",
      subtitle: "Olivia Chen",
      detail: "Today, 10:42 AM",
      status: "Paid",
      value: "$48.60",
    },
    {
      id: "TX-9841",
      name: "Order #QB-2840",
      subtitle: "Marcus Reed",
      detail: "Today, 10:16 AM",
      status: "Processing",
      value: "$32.15",
    },
    {
      id: "TX-9840",
      name: "Order #QB-2839",
      subtitle: "Ava Patel",
      detail: "Today, 9:58 AM",
      status: "Refunded",
      value: "$21.80",
    },
  ],
};

const STORE_RECORDS: Record<string, DashboardRecord[]> = {
  "Manage Products": [
    {
      id: "PR-1042",
      name: "Organic Hass Avocados",
      subtitle: "Fresh produce",
      detail: "4-pack",
      status: "Published",
      value: "$5.49",
    },
    {
      id: "PR-1041",
      name: "Orchard Honeycrisp Apples",
      subtitle: "Fresh produce",
      detail: "1 kg bag",
      status: "Published",
      value: "$4.79",
    },
    {
      id: "PR-1040",
      name: "Raw Wildflower Honey",
      subtitle: "Pantry staples",
      detail: "340 g jar",
      status: "Draft",
      value: "$8.95",
    },
  ],
  Inventory: [
    {
      id: "IN-028",
      name: "Organic Hass Avocados",
      subtitle: "SKU: AV-204",
      detail: "Fresh produce",
      status: "Low stock",
      value: "6 units",
    },
    {
      id: "IN-027",
      name: "Orchard Honeycrisp Apples",
      subtitle: "SKU: AP-116",
      detail: "Fresh produce",
      status: "In stock",
      value: "42 units",
    },
    {
      id: "IN-026",
      name: "Raw Wildflower Honey",
      subtitle: "SKU: HY-042",
      detail: "Pantry staples",
      status: "In stock",
      value: "21 units",
    },
  ],
  "Manage Orders": [
    {
      id: "QB-2841",
      name: "Olivia Chen",
      subtitle: "Placed today, 10:42 AM",
      detail: "4 items",
      status: "Preparing",
      value: "$48.60",
    },
    {
      id: "QB-2840",
      name: "Marcus Reed",
      subtitle: "Placed today, 10:16 AM",
      detail: "3 items",
      status: "Ready",
      value: "$32.15",
    },
    {
      id: "QB-2837",
      name: "Ava Patel",
      subtitle: "Placed yesterday, 5:18 PM",
      detail: "6 items",
      status: "Delivered",
      value: "$64.20",
    },
  ],
};

const CUSTOMER_RECORDS: Record<string, DashboardRecord[]> = {
  "My Orders": [
    {
      id: "QB-2841",
      name: "Greenleaf Organic Market",
      subtitle: "Today, 10:42 AM",
      detail: "4 items",
      status: "On the way",
      value: "$48.60",
    },
    {
      id: "QB-2798",
      name: "Hearth & Crumb Bakery",
      subtitle: "Jun 14, 2025",
      detail: "2 items",
      status: "Delivered",
      value: "$16.75",
    },
    {
      id: "QB-2702",
      name: "Meadowbrook Creamery & Co.",
      subtitle: "Jun 08, 2025",
      detail: "3 items",
      status: "Delivered",
      value: "$24.30",
    },
  ],
};

export function getDashboardRecords(
  role: DashboardRole,
  section: string,
): DashboardRecord[] {
  if (role === "admin") return ADMIN_RECORDS[section] ?? [];
  if (role === "store-manager") return STORE_RECORDS[section] ?? [];
  return CUSTOMER_RECORDS[section] ?? [];
}

export const DASHBOARD_STATS: Record<
  DashboardRole,
  { label: string; value: string; trend: string; icon: string }[]
> = {
  admin: [
    { label: "Total orders", value: "1,284", trend: "+12.8%", icon: "receipt" },
    { label: "Active shops", value: "48", trend: "+4 this month", icon: "store" },
    {
      label: "Customers",
      value: "3,642",
      trend: "+8.2%",
      icon: "users",
    },
    {
      label: "Gross sales",
      value: "$28,460",
      trend: "+6.4%",
      icon: "chart",
    },
  ],
  "store-manager": [
    { label: "Orders today", value: "28", trend: "+8.4%", icon: "receipt" },
    { label: "Products", value: "126", trend: "4 need restocking", icon: "box" },
    { label: "Shop rating", value: "4.9", trend: "From 412 reviews", icon: "star" },
    { label: "Sales this week", value: "$2,840", trend: "+12.6%", icon: "chart" },
  ],
  customer: [
    { label: "Orders placed", value: "12", trend: "Across 5 local shops", icon: "receipt" },
    { label: "In progress", value: "1", trend: "Arriving today", icon: "delivery" },
    { label: "Local shops", value: "5", trend: "In your neighborhood", icon: "store" },
    { label: "Basket savings", value: "$24.80", trend: "This month", icon: "spark" },
  ],
};
