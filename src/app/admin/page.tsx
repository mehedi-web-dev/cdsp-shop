import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";

export const metadata: Metadata = {
  title: "Admin Dashboard — CDSP Shop",
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
