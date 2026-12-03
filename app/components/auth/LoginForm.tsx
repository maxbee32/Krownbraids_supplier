
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const STORAGE_KEYS = {
  token: "adminToken",
  userId: "userId",
  supplierData: "supplierData",
  userRole: "userRole",
} as const;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState("");

  useEffect(() => {
    const verified = searchParams.get("verified");
    const registered = searchParams.get("registered");
    const reset = searchParams.get("reset");
    const reason = searchParams.get("reason");
    const emailParam = searchParams.get("email");

    setError("");
    setSuccess("");

    if (verified === "true") {
      setSuccess(
        "Email verified successfully. Please sign in to continue."
      );
    } else if (registered === "true") {
      setSuccess(
        "Account created. Please sign in to continue."
      );
    } else if (reset === "true") {
      setSuccess(
        "Password reset successful. Please sign in with your new password."
      );
    } else if (reason === "expired") {
      setError(
        "Your session has expired. Please sign in again."
      );
    } else if (reason === "missing") {
      setError("Please sign in to continue.");
    } else if (reason === "signed-out") {
      setSuccess("You've been signed out.");
    }

    if (emailParam) {
      setPrefillEmail(emailParam);
    }
  }, [searchParams]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setIsLoading(true);
    setError("");
    setSuccess("");

    const formData = new FormData(e.currentTarget);

    const email = (formData.get("email") as string).trim();
    const password = formData.get("password") as string;

    try {
      // STEP 1: Authenticate and retrieve JWT
      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const loginData = await loginResponse.json().catch(() => ({}));

      if (!loginResponse.ok) {
        setError(
          loginData.message || "Invalid email or password."
        );
        return;
      }

      const token = loginData.token;

      if (!token) {
        setError("Login failed. No authentication token received.");
        return;
      }

      // STEP 2: Persist session
      localStorage.setItem(STORAGE_KEYS.token, token);

      const supplierId = loginData.supplierId || loginData.userId;

      if (supplierId) {
        localStorage.setItem(
          STORAGE_KEYS.userId,
          String(supplierId)
        );

        localStorage.setItem(
          STORAGE_KEYS.supplierData,
          JSON.stringify({
            id: supplierId,
            fullName: loginData.fullName ?? null,
            email: loginData.email ?? email,
            role: loginData.role ?? "SUPPLIER",
          })
        );
      }

      if (loginData.role) {
        localStorage.setItem(
          STORAGE_KEYS.userRole,
          loginData.role
        );
      }

      // STEP 3: Fetch onboarding status
      let statusData: {
        data?: {
          onboardingCompleted?: boolean;
          status?: string;
        };
      } | null = null;

      try {
        const statusResponse = await fetch(
          "/api/auth/onboarding/status",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (statusResponse.ok) {
          statusData = await statusResponse
            .json()
            .catch(() => null);
        }
      } catch {
        // Continue to onboarding if status cannot be retrieved.
      }

      // STEP 4: Route according to onboarding status
      const status = statusData?.data;

      // No business record yet
      if (!status) {
        router.replace("/onboarding");
        return;
      }

      // Onboarding is incomplete
      if (!status.onboardingCompleted) {
        router.replace("/onboarding");
        return;
      }

      // Onboarding is complete: check account review status
      switch (status.status) {
        case "PAYMENT_CONFIRMED":
        case "PENDING_APPROVAL":
        case "REVIEW":
          router.replace("/pending-approval");
          return;

        case "REJECTED":
        case "DECLINED":
          router.replace("/reject");
          return;

        case "SUSPENDED":
          router.replace("/dashboard/suspended");
          return;

        case "APPROVED":
        case "ACTIVE":
          router.replace("/dashboard");
          return;

        case "IN_PROGRESS":
        case "BUSINESS":
        case "PLAN":
        case "PAYMENT":
          router.replace("/onboarding");
          return;

        default:
          router.replace("/onboarding");
          return;
      }
    } catch {
      setError(
        "Something went wrong while signing in. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full">
      {/* Introduction */}
      <div className="mb-7">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />

          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-600">
            Supplier portal
          </span>
        </div>

        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
          Sign in to your account
        </h2>

        <p className="mt-2 text-sm leading-6 text-neutral-500">
          Welcome back. Enter your details to access your supplier dashboard.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-5"
        noValidate={false}
      >
        {/* Success message */}
        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />

            <p className="leading-5">{success}</p>
          </div>
        )}

        {/* Email */}
        <Input
          key={prefillEmail}
          type="email"
          name="email"
          placeholder="you@company.com"
          required
          icon="mail"
          label="Email address"
          defaultValue={prefillEmail}
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
        />

        {/* Password */}
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter your password"
            required
            icon="lock"
            label="Password"
            autoComplete="current-password"
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            className="absolute right-3 top-[38px] rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-300"
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        {/* Remember me and forgot password */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              name="remember"
              className="h-4 w-4 cursor-pointer rounded border-neutral-300 accent-neutral-950 focus:ring-2 focus:ring-neutral-400"
            />

            <span className="text-sm text-neutral-600">
              Remember me
            </span>
          </label>

          <Link
            href="/forgot-password"
            className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

            <div>
              <p className="font-semibold">
                Unable to sign in
              </p>

              <p className="mt-1 leading-5">{error}</p>
            </div>
          </div>
        )}

        {/* Submit button */}
        <Button
          type="submit"
          className="group w-full justify-center !rounded-xl !py-3.5 !text-sm !font-semibold"
          isLoading={isLoading}
        >
          {isLoading ? (
            "Signing you in..."
          ) : (
            <>
              Sign in to your account

              <ArrowRight
                size={17}
                className="ml-2 transition-transform group-hover:translate-x-1"
              />
            </>
          )}
        </Button>

        {/* Security information */}
        <div className="flex items-center justify-center gap-2 pt-1 text-xs text-neutral-400">
          <ShieldCheck size={15} />

          <span>Secure access to your supplier workspace</span>
        </div>
      </form>

      {/* Signup link */}
      <div className="mt-7 border-t border-neutral-100 pt-6 text-center">
        <p className="text-sm text-neutral-500">
          Don&apos;t have a supplier account?{" "}

          <Link
            href="/signup"
            className="font-semibold text-neutral-950 transition-colors hover:text-amber-700"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
