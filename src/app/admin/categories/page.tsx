import type { Metadata } from "next";
import { AdminCategoriesView } from "@/components/admin/AdminCategoriesView";

export const metadata: Metadata = {
  title: "Admin Categories — CDSP Shop",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesView />;
}
