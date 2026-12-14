import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CheckoutView } from "@/components/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout — CDSP Shop",
  description: "Complete your Cash on Delivery order at CDSP Shop.",
};

export default function CheckoutPage() {
  return (
    <ProtectedRoute allowedRoles={["customer"]} forbiddenRedirect="/admin">
      <CheckoutView />
    </ProtectedRoute>
  );
}
