"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthServiceError } from "@/services/authService";
import { FormField } from "./FormField";
import { PasswordInput } from "./PasswordInput";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{5,20}$/;

export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = "Please enter your full name (at least 2 characters).";
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      errors.phone = "Phone number is required.";
    } else if (!PHONE_REGEX.test(trimmedPhone)) {
      errors.phone = "Please enter a valid phone number.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await register({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      setSuccessMessage(
        response.message || "User registered successfully. Redirecting to login..."
      );
      setPassword("");
      setConfirmPassword("");
      router.push("/login?registered=1");
    } catch (error) {
      if (error instanceof AuthServiceError) {
        if (error.fieldErrors) {
          const mapped: Record<string, string> = { ...error.fieldErrors };
          if (mapped.name && !mapped.fullName) {
            mapped.fullName = mapped.name;
          }
          setFieldErrors(mapped);
        }
        setFormError(error.message);
      } else {
        setFormError("An unexpected error occurred during registration.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError?: string) =>
    `h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 ${
      hasError
        ? "border-rose-500 focus:border-rose-600 focus:ring-rose-500/15"
        : "border-zinc-300 focus:border-zinc-950 focus:ring-zinc-950/10 dark:border-zinc-700 dark:focus:border-white dark:focus:ring-white/15"
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{successMessage}</span>
        </div>
      )}

      <FormField
        id="register-fullname"
        label="Full name"
        error={fieldErrors.fullName}
        required
      >
        <input
          id="register-fullname"
          name="fullName"
          type="text"
          autoComplete="name"
          value={fullName}
          disabled={isSubmitting}
          onChange={(e) => {
            setFullName(e.target.value);
            clearFieldError("fullName");
          }}
          placeholder="Alex Rahman"
          aria-invalid={Boolean(fieldErrors.fullName)}
          aria-describedby={
            fieldErrors.fullName ? "register-fullname-error" : undefined
          }
          className={inputClass(fieldErrors.fullName)}
        />
      </FormField>

      <FormField
        id="register-email"
        label="Email address"
        error={fieldErrors.email}
        required
      >
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          disabled={isSubmitting}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
          placeholder="you@example.com"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={
            fieldErrors.email ? "register-email-error" : undefined
          }
          className={inputClass(fieldErrors.email)}
        />
      </FormField>

      <FormField
        id="register-phone"
        label="Phone number"
        error={fieldErrors.phone}
        required
      >
        <input
          id="register-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          disabled={isSubmitting}
          onChange={(e) => {
            setPhone(e.target.value);
            clearFieldError("phone");
          }}
          placeholder="+1 (555) 234-5678"
          aria-invalid={Boolean(fieldErrors.phone)}
          aria-describedby={
            fieldErrors.phone ? "register-phone-error" : undefined
          }
          className={inputClass(fieldErrors.phone)}
        />
      </FormField>

      <FormField
        id="register-password"
        label="Password"
        error={fieldErrors.password}
        hint="Minimum 6 characters."
        required
      >
        <PasswordInput
          id="register-password"
          name="password"
          value={password}
          disabled={isSubmitting}
          hasError={Boolean(fieldErrors.password)}
          placeholder="Create a strong password"
          autoComplete="new-password"
          onChange={(val) => {
            setPassword(val);
            clearFieldError("password");
          }}
        />
      </FormField>

      <FormField
        id="register-confirm-password"
        label="Confirm password"
        error={fieldErrors.confirmPassword}
        required
      >
        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          value={confirmPassword}
          disabled={isSubmitting}
          hasError={Boolean(fieldErrors.confirmPassword)}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          onChange={(val) => {
            setConfirmPassword(val);
            clearFieldError("confirmPassword");
          }}
        />
      </FormField>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Creating account...</span>
          </>
        ) : (
          <span>Create Account</span>
        )}
      </button>

      <p className="pt-1 text-center text-xs text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-zinc-950 underline-offset-4 hover:underline dark:text-white"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
