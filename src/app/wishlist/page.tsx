import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { WishlistView } from "@/components/WishlistView";

export const metadata: Metadata = {
  title: "Wishlist — CDSP Shop",
  description: "View and manage your saved CDSP Shop wishlist products.",
};

export default function WishlistPage() {
  return (
    <ProtectedRoute allowedRoles={["customer"]} forbiddenRedirect="/admin">
      <WishlistView />
    </ProtectedRoute>
  );
}
