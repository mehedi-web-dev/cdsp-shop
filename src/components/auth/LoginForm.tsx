"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthServiceError } from "@/services/authService";
import { FormField } from "./FormField";
import { PasswordInput } from "./PasswordInput";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginFormProps {
  registered?: boolean;
  redirectTo?: string;
}

function getSafeRedirectPath(
  redirectTo: string | undefined,
  role: string
): string {
  if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) {
    if (redirectTo.startsWith("/admin") && role !== "admin") {
      return "/account";
    }
    if (redirectTo !== "/login" && redirectTo !== "/register") {
      return redirectTo;
    }
  }
  return role === "admin" ? "/admin" : "/account";
}

export function LoginForm({
  registered = false,
  redirectTo,
}: LoginFormProps) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    registered
      ? "Account created successfully. Please sign in with your credentials."
      : null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !isSubmitting) {
      router.replace(getSafeRedirectPath(redirectTo, user.role));
    }
  }, [isLoading, isAuthenticated, user, isSubmitting, redirectTo, router]);

  const validate = () => {
    const errors: Record<string, string> = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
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
      const loggedInUser = await login({
        email: email.trim(),
        password,
      });

      setSuccessMessage("Login successful.");
      router.replace(getSafeRedirectPath(redirectTo, loggedInUser.role));
    } catch (error) {
      if (error instanceof AuthServiceError) {
        if (error.fieldErrors) {
          setFieldErrors(error.fieldErrors);
        }
        setFormError(error.message);
      } else {
        setFormError("An unexpected error occurred while signing in.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
        id="login-email"
        label="Email address"
        error={fieldErrors.email}
        required
      >
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          disabled={isSubmitting}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: "" }));
            }
          }}
          placeholder="you@example.com"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
          className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 ${
            fieldErrors.email
              ? "border-rose-500 focus:border-rose-600 focus:ring-rose-500/15"
              : "border-zinc-300 focus:border-zinc-950 focus:ring-zinc-950/10 dark:border-zinc-700 dark:focus:border-white dark:focus:ring-white/15"
          }`}
        />
      </FormField>

      <FormField
        id="login-password"
        label="Password"
        error={fieldErrors.password}
        required
      >
        <PasswordInput
          id="login-password"
          name="password"
          value={password}
          disabled={isSubmitting}
          hasError={Boolean(fieldErrors.password)}
          onChange={(val) => {
            setPassword(val);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: "" }));
            }
          }}
          autoComplete="current-password"
        />
      </FormField>

      <div className="flex items-center justify-between gap-2 text-xs">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={rememberMe}
            disabled={isSubmitting}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 accent-emerald-600"
          />
          <span>Remember me</span>
        </label>

        <button
          type="button"
          onClick={() => setForgotNotice((prev) => !prev)}
          className="font-semibold text-zinc-700 underline-offset-4 hover:text-zinc-950 hover:underline dark:text-zinc-300 dark:hover:text-white"
        >
          Forgot password?
        </button>
      </div>

      {forgotNotice && (
        <p className="rounded-xl border border-zinc-200 bg-stone-50 px-3 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          Password reset is a placeholder and will be connected to the backend
          recovery flow.
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Signing in...</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </button>

      <p className="pt-1 text-center text-xs text-zinc-600 dark:text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-zinc-950 underline-offset-4 hover:underline dark:text-white"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
