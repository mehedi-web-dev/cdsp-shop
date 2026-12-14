import type { Metadata } from "next";
import { AdminCustomersView } from "@/components/admin/AdminCustomersView";

export const metadata: Metadata = {
  title: "Admin Customers — CDSP Shop",
};

export default function AdminCustomersPage() {
  return <AdminCustomersView />;
}
