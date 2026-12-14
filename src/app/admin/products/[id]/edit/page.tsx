import type { Metadata } from "next";
import { AdminEditProductLoader } from "@/components/admin/AdminEditProductLoader";

export const metadata: Metadata = {
  title: "Edit Product — CDSP Admin",
};

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminEditProductLoader productId={id} />;
}
