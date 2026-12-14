import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OrdersListView } from "@/components/OrdersListView";

export const metadata: Metadata = {
  title: "My Orders — CDSP Shop",
  description: "View your CDSP Shop Cash on Delivery order history.",
};

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrdersListView />
    </ProtectedRoute>
  );
}
