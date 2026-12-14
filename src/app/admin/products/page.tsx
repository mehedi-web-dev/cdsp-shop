import type { Metadata } from "next";
import { AdminProductsView } from "@/components/admin/AdminProductsView";

export const metadata: Metadata = {
  title: "Admin Products — CDSP Shop",
};

export default function AdminProductsPage() {
  return <AdminProductsView />;
}
