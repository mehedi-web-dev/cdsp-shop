import type { Metadata } from "next";
import { AccountOverview } from "@/components/auth/AccountOverview";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const metadata: Metadata = {
  title: "My Account — CDSP Shop",
  description: "View your CDSP Shop profile, order history, and wishlist.",
};

export default function AccountPage() {
  return (
    <ProtectedRoute>
      <AccountOverview />
    </ProtectedRoute>
  );
}
