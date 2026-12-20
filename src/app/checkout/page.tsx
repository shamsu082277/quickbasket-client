import { CheckoutView } from "@/features/cart/components/checkout-view";
import { ProtectedRoute } from "@/features/auth";

export default function CheckoutPage() {
  return (
    <ProtectedRoute requiredRole="customer">
      <CheckoutView />
    </ProtectedRoute>
  );
}
