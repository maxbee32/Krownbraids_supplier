
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import {
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export function SignupForm() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const data = {
      fullName: formData.get("fullName") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      password: formData.get("password") as string,
    };

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(responseData.message || "Registration failed. Please try again.");
        return;
      }

      if (responseData.token) {
        localStorage.setItem("adminToken", responseData.token);

        if (responseData.userId) {
          localStorage.setItem("userId", String(responseData.userId));
        }

        if (responseData.role) {
          localStorage.setItem("userRole", responseData.role);
        }
      }

      router.push(
        `/verify-otp?email=${encodeURIComponent(data.email)}`
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full">
      {/* Form introduction */}
      <div className="mb-7">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-600">
            Supplier registration
          </span>
        </div>

        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
          Get started today
        </h2>

        <p className="mt-2 text-sm leading-6 text-neutral-500">
          Enter your details below to create your KrownBraids supplier account.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        {/* Personal details */}
        <div className="space-y-4">
          <Input
            type="text"
            name="fullName"
            placeholder="John Doe"
            required
            icon="user"
            label="Full name"
            autoComplete="name"
          />

          <Input
            type="email"
            name="email"
            placeholder="you@company.com"
            required
            icon="mail"
            label="Business email address"
            autoComplete="email"
          />

          <Input
            type="tel"
            name="phone"
            placeholder="+44 7000 000000"
            required
            icon="phone"
            label="Phone number"
            autoComplete="tel"
          />

          {/* Password */}
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a secure password"
              required
              icon="lock"
              label="Password"
              hint="Use at least 8 characters."
              autoComplete="new-password"
              minLength={8}
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="absolute right-3 top-[38px] rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-300"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Terms */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
          <div className="flex items-start gap-3">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-neutral-300 accent-neutral-950 focus:ring-2 focus:ring-neutral-400"
            />

            <label
              htmlFor="terms"
              className="cursor-pointer text-sm leading-6 text-neutral-600"
            >
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-semibold text-neutral-950 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-900"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-semibold text-neutral-950 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-900"
              >
                Privacy Policy
              </Link>
              .
            </label>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

            <div>
              <p className="font-semibold">Registration unsuccessful</p>
              <p className="mt-1 leading-5">{error}</p>
            </div>
          </div>
        )}

        {/* Submit */}
        <Button
          type="submit"
          className="group w-full justify-center !rounded-xl !py-3.5 !text-sm !font-semibold"
          isLoading={isLoading}
        >
          {isLoading ? (
            "Creating your account..."
          ) : (
            <>
              Create supplier account
              <ArrowRight
                size={17}
                className="ml-2 transition-transform group-hover:translate-x-1"
              />
            </>
          )}
        </Button>

        {/* Security note */}
        <div className="flex items-center justify-center gap-2 pt-1 text-xs text-neutral-400">
          <ShieldCheck size={15} />
          <span>Your registration details are handled securely.</span>
        </div>
      </form>

      {/* Sign in */}
      <div className="mt-7 border-t border-neutral-100 pt-6 text-center">
        <p className="text-sm text-neutral-500">
          Already have a supplier account?{" "}
          <Link
            href="/login"
            className="font-semibold text-neutral-950 transition-colors hover:text-amber-700"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* Verification information */}
      <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50/70 p-4">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />

        <p className="text-xs leading-5 text-neutral-600">
          After registration, you&apos;ll be asked to verify your email address
          before continuing.
        </p>
      </div>
    </div>
  );
}
