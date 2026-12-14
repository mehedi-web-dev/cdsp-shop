import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OrderDetailsView } from "@/components/OrderDetailsView";

export const metadata: Metadata = {
  title: "Order Details — CDSP Shop",
  description: "View your CDSP Shop order summary, shipping, and status.",
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const { id } = await params;
  const { placed } = await searchParams;

  return (
    <ProtectedRoute>
      <OrderDetailsView orderId={id} justPlaced={placed === "1"} />
    </ProtectedRoute>
  );
}
