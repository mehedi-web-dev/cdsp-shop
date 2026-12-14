import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CartView } from "@/components/CartView";

export const metadata: Metadata = {
  title: "Shopping Cart — CDSP Shop",
  description: "Review and manage items in your CDSP Shop cart.",
};

export default function CartPage() {
  return (
    <ProtectedRoute allowedRoles={["customer"]} forbiddenRedirect="/admin">
      <CartView />
    </ProtectedRoute>
  );
}
