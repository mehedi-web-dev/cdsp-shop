import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In — CDSP Shop",
  description: "Sign in to your CDSP Shop customer account.",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your CDSP Shop account, wishlist, and orders."
    >
      <LoginForm />
    </AuthLayout>
  );
}
