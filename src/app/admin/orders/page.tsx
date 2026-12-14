import type { Metadata } from "next";
import { AdminOrdersView } from "@/components/admin/AdminOrdersView";

export const metadata: Metadata = {
  title: "Admin Orders — CDSP Shop",
};

export default function AdminOrdersPage() {
  return <AdminOrdersView />;
}
