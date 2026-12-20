import { ProtectedRoute } from "@/features/auth";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export default function OrdersPage() {
  return (
    <ProtectedRoute requiredRole="customer">
      <DashboardView initialSection="My Orders" />
    </ProtectedRoute>
  );
}
