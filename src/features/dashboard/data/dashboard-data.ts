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
      name: "Nusrat Jahan",
      subtitle: "nusrat.jahan@example.bd · +880 1712-345678",
      detail: "Dhanmondi, Dhaka",
      status: "Active",
      value: "12 orders",
    },
    {
      id: "CU-2080",
      name: "Md. Rafiq Ahmed",
      subtitle: "rafiq.ahmed@example.bd · +880 1812-345679",
      detail: "Narsingdi Sadar",
      status: "Active",
      value: "8 orders",
    },
    {
      id: "CU-2079",
      name: "Farzana Akter",
      subtitle: "farzana.akter@example.bd · +880 1912-345670",
      detail: "Tongi, Gazipur",
      status: "Review",
      value: "3 orders",
    },
  ],
  "Manage store managers": [
    {
      id: "SM-104",
      name: "Abdul Karim",
      subtitle: "karim@example.bd · +880 1711-223344",
      detail: "Narsingdi Bazar",
      status: "Verified",
      value: "Since Mar 2025",
    },
    {
      id: "SM-103",
      name: "Shahana Begum",
      subtitle: "shahana@example.bd · +880 1811-223355",
      detail: "Mayer Doa Store",
      status: "Verified",
      value: "Since Feb 2025",
    },
    {
      id: "SM-102",
      name: "Jamal Uddin",
      subtitle: "jamal@example.bd · +880 1911-223366",
      detail: "Chattogram Fish Corner",
      status: "Pending",
      value: "Applied Jun 12",
    },
  ],
  "Manage shops": [
    {
      id: "SH-318",
      name: "Narsingdi Bazar",
      subtitle: "Narsingdi Sadar, Narsingdi",
      detail: "Local grocery market",
      status: "Open",
      value: "4.9 rating",
    },
    {
      id: "SH-317",
      name: "Mayer Doa Store",
      subtitle: "Narsingdi Sadar, Narsingdi",
      detail: "Neighborhood grocery",
      status: "Open",
      value: "4.8 rating",
    },
    {
      id: "SH-316",
      name: "Chattogram Fish Corner",
      subtitle: "Nasirabad, Chattogram",
      detail: "Fish & meat market",
      status: "Review",
      value: "4.7 rating",
    },
  ],
  "Manage categories": [
    {
      id: "CA-018",
      name: "Fresh Vegetables",
      subtitle: "Potatoes, onions, greens and more",
      detail: "48 products",
      status: "Visible",
      value: "8 shops",
    },
    {
      id: "CA-017",
      name: "Rice & Grains",
      subtitle: "Miniket rice and everyday grains",
      detail: "32 products",
      status: "Visible",
      value: "7 shops",
    },
    {
      id: "CA-016",
      name: "Fish & Meat",
      subtitle: "Fresh fish and chicken",
      detail: "38 products",
      status: "Visible",
      value: "5 shops",
    },
  ],
  "Manage transactions": [
    {
      id: "TX-9842",
      name: "Order #QB-2841",
      subtitle: "Nusrat Jahan",
      detail: "Today, 10:42 AM",
      status: "Paid",
      value: "৳1,860",
    },
    {
      id: "TX-9841",
      name: "Order #QB-2840",
      subtitle: "Md. Rafiq Ahmed",
      detail: "Today, 10:16 AM",
      status: "Processing",
      value: "৳1,215",
    },
    {
      id: "TX-9840",
      name: "Order #QB-2839",
      subtitle: "Farzana Akter",
      detail: "Today, 9:58 AM",
      status: "Refunded",
      value: "৳780",
    },
  ],
};

const STORE_RECORDS: Record<string, DashboardRecord[]> = {
  "Manage Products": [
    {
      id: "PR-1042",
      name: "Miniket Rice",
      subtitle: "Rice & grains",
      detail: "5 kg bag",
      status: "Published",
      value: "৳445",
    },
    {
      id: "PR-1041",
      name: "Masoor Dal",
      subtitle: "Lentils & pulses",
      detail: "1 kg",
      status: "Published",
      value: "৳135",
    },
    {
      id: "PR-1040",
      name: "Pure Mustard Oil",
      subtitle: "Oil & spices",
      detail: "1 L bottle",
      status: "Draft",
      value: "৳280",
    },
  ],
  Inventory: [
    {
      id: "IN-028",
      name: "Miniket Rice",
      subtitle: "SKU: RC-204",
      detail: "Rice & grains",
      status: "Low stock",
      value: "6 bags",
    },
    {
      id: "IN-027",
      name: "Masoor Dal",
      subtitle: "SKU: DL-116",
      detail: "Lentils & pulses",
      status: "In stock",
      value: "42 kg",
    },
    {
      id: "IN-026",
      name: "Fresh Red Onions",
      subtitle: "SKU: ON-042",
      detail: "Fresh vegetables",
      status: "In stock",
      value: "21 kg",
    },
  ],
  "Manage Orders": [
    {
      id: "QB-2841",
      name: "Nusrat Jahan",
      subtitle: "Dhanmondi, Dhaka · +880 1712-345678",
      detail: "4 items",
      status: "Preparing",
      value: "৳1,860",
    },
    {
      id: "QB-2840",
      name: "Md. Rafiq Ahmed",
      subtitle: "Narsingdi Sadar · +880 1812-345679",
      detail: "3 items",
      status: "Ready",
      value: "৳1,215",
    },
    {
      id: "QB-2837",
      name: "Farzana Akter",
      subtitle: "Tongi, Gazipur · +880 1912-345670",
      detail: "6 items",
      status: "Delivered",
      value: "৳2,420",
    },
  ],
};

const CUSTOMER_RECORDS: Record<string, DashboardRecord[]> = {
  "My Orders": [
    {
      id: "QB-2841",
      name: "Narsingdi Bazar",
      subtitle: "Today, 10:42 AM",
      detail: "4 items · Narsingdi Sadar",
      status: "On the way",
      value: "৳1,860",
    },
    {
      id: "QB-2798",
      name: "Mayer Doa Store",
      subtitle: "Jun 14, 2025",
      detail: "2 items · Narsingdi Sadar",
      status: "Delivered",
      value: "৳675",
    },
    {
      id: "QB-2702",
      name: "Bhai Bhai General Store",
      subtitle: "Jun 08, 2025",
      detail: "3 items · Tongi, Gazipur",
      status: "Delivered",
      value: "৳930",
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
      value: "৳2,84,600",
      trend: "+6.4%",
      icon: "chart",
    },
  ],
  "store-manager": [
    { label: "Orders today", value: "28", trend: "+8.4%", icon: "receipt" },
    { label: "Products", value: "126", trend: "4 need restocking", icon: "box" },
    { label: "Shop rating", value: "4.9", trend: "From 312 reviews", icon: "star" },
    { label: "Sales this week", value: "৳28,400", trend: "+12.6%", icon: "chart" },
  ],
  customer: [
    { label: "Orders placed", value: "12", trend: "Across 5 local shops", icon: "receipt" },
    { label: "In progress", value: "1", trend: "Arriving today", icon: "delivery" },
    { label: "Local shops", value: "5", trend: "In your area", icon: "store" },
    { label: "Basket savings", value: "৳248", trend: "This month", icon: "spark" },
  ],
};
