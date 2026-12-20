import { DashboardView } from "@/features/dashboard/components/dashboard-view";
import { ProtectedRoute } from "@/features/auth";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardView />
    </ProtectedRoute>
  );
}
