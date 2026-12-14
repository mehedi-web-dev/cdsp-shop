import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account — CDSP Shop",
  description: "Create a CDSP Shop customer account.",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join CDSP Shop to save favorites and track future orders."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
