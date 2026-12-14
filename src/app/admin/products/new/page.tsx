import type { Metadata } from "next";
import { AdminProductForm } from "@/components/admin/AdminProductForm";

export const metadata: Metadata = {
  title: "Create Product — CDSP Admin",
};

export default function AdminNewProductPage() {
  return <AdminProductForm />;
}
