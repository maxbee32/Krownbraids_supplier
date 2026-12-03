
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCardIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  TruckIcon,
  ClipboardDocumentListIcon,
  BanknotesIcon,
  ClockIcon,
  SparklesIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  BuildingStorefrontIcon,
  ArrowUpRightIcon,
  CheckCircleIcon,
  UserCircleIcon,
  PlusIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";

import { useAuthToken } from "../../lib/hooks/useAuthToken";
import { useRevenue } from "../../lib/hooks/useRevenue";

interface BusinessProfile {
  id: string;
  companyName: string | null;
  companyType: string | null;
  planName: string | null;
  billingCycle: string | null;
  status: string;
  onboardingStep: string | null;
  onboardingCompleted: boolean;
  paymentStatus: string | null;
  paymentMethod: string | null;
  paymentCompletedAt: string | null;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
}

interface StoredSupplier {
  id?: string;
  fullName?: string;
  email?: string;
  role?: string;
}

interface GettingStartedStep {
  title: string;
  description: string;
  href: string;
  completed: boolean;
  icon: typeof BuildingStorefrontIcon;
  action: string;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function daysBetween(from: Date, to: Date) {
  return Math.ceil(
    (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)
  );
}

function isTrialBusiness(business: BusinessProfile | null) {
  return (
    business?.paymentMethod?.toUpperCase() === "TRIAL" ||
    business?.paymentStatus?.toUpperCase() === "TRIAL"
  );
}

function isPaidBusiness(business: BusinessProfile | null) {
  return (
    business?.paymentStatus?.toUpperCase() === "SUCCESS" &&
    business?.paymentMethod?.toUpperCase() !== "TRIAL"
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(value);
}

export default function SupplierDashboardPage() {
  const [business, setBusiness] = useState<BusinessProfile | null>(null);
  const [supplier, setSupplier] = useState<StoredSupplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const token = useAuthToken();

  const {
    summary: revenue,
    loading: revenueLoading,
  } = useRevenue(token);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        setLoading(true);
        setError(null);

        const stored = localStorage.getItem("adminToken");

        if (!stored) {
          throw new Error("Not authenticated. Please sign in again.");
        }

        const storedSupplier = localStorage.getItem("supplierData");

        if (storedSupplier) {
          try {
            setSupplier(JSON.parse(storedSupplier));
          } catch {
            setSupplier(null);
          }
        }

        const res = await fetch("/api/auth/supplier/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${stored}`,
            "Content-Type": "application/json",
          },
        });

        const responseText = await res.text();

        let data: {
          success?: boolean;
          message?: string;
          data?: BusinessProfile;
        };

        try {
          data = JSON.parse(responseText);
        } catch {
          throw new Error("The server returned an invalid response.");
        }

        if (!res.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load business profile."
          );
        }

        setBusiness(data.data ?? null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBusiness();
  }, []);

  const status = business?.status || "IN_PROGRESS";

  const firstName =
    supplier?.fullName?.trim().split(" ")[0] || "there";

  const isTrial = isTrialBusiness(business);
  const isPaid = isPaidBusiness(business);

  const trialDaysLeft =
    isTrial && business?.subscriptionEndDate
      ? daysBetween(
          new Date(),
          new Date(business.subscriptionEndDate)
        )
      : null;

  const totalRevenue = Number(revenue?.totalRevenue ?? 0);
  const monthRevenue = Number(revenue?.thisMonthRevenue ?? 0);

  const hasRevenue = totalRevenue > 0;

  const showGettingStarted = isTrial && !hasRevenue;

  const onboardingComplete =
    business?.onboardingCompleted ?? false;

  const steps: GettingStartedStep[] = [
    {
      title: "Add your first product",
      description:
        "Start building your catalogue by adding products to your store.",
      href: "/dashboard/products",
      completed: false,
      icon: PlusIcon,
      action: "Add product",
    },
    {
      title: "Complete your business profile",
      description:
        "Make sure your business information is accurate and up to date.",
      href: "/dashboard/profile",
      completed: onboardingComplete,
      icon: BuildingStorefrontIcon,
      action: "View profile",
    },
    {
      title: "Review your subscription",
      description:
        "Check your subscription plan and payment information.",
      href: "/dashboard/subscription",
      completed: isPaid,
      icon: CreditCardIcon,
      action: "View subscription",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse space-y-8">
            <div className="h-8 w-64 rounded-lg bg-neutral-200" />
            <div className="h-5 w-80 max-w-full rounded-lg bg-neutral-200" />
            <div className="h-64 rounded-3xl bg-neutral-200" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-36 rounded-2xl bg-neutral-200" />
              <div className="h-36 rounded-2xl bg-neutral-200" />
              <div className="h-36 rounded-2xl bg-neutral-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <ExclamationTriangleIcon className="h-7 w-7 text-red-600" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-neutral-900">
            Unable to load dashboard
          </h2>

          <p className="mt-2 text-sm leading-6 text-neutral-600">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900">
                <Squares2X2Icon className="h-5 w-5 text-white" />
              </div>

              <span className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">
                Supplier workspace
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
              Welcome back, {firstName}
            </h1>

            <p className="mt-2 text-sm text-neutral-500 sm:text-base">
              Here&apos;s what&apos;s happening with your business today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusPill status={status} />

            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 shadow-sm transition hover:bg-neutral-100"
            >
              <UserCircleIcon className="h-5 w-5" />
              My profile
            </Link>
          </div>
        </div>

        {/* Business identity */}
        <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
              <BuildingStorefrontIcon className="h-6 w-6 text-neutral-700" />
            </div>

            <div>
              <p className="font-semibold text-neutral-900">
                {business?.companyName || "Your business"}
              </p>

              <p className="mt-1 text-sm text-neutral-500">
                {business?.companyType || "Business account"}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/profile"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-700 transition hover:text-neutral-950"
          >
            Manage business
            <ArrowUpRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {/* Trial notification */}
        {isTrial && trialDaysLeft !== null && trialDaysLeft > 0 && (
          <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100">
                <ClockIcon className="h-5 w-5 text-amber-700" />
              </div>

              <div>
                <h3 className="font-semibold text-amber-950">
                  Your free trial is active
                </h3>

                <p className="mt-1 text-sm leading-6 text-amber-800">
                  You have{" "}
                  <strong>
                    {trialDaysLeft}{" "}
                    {trialDaysLeft === 1 ? "day" : "days"}
                  </strong>{" "}
                  remaining in your trial. Review your subscription
                  before it expires.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/subscription"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              View subscription
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Expired trial notification */}
        {isTrial && trialDaysLeft !== null && trialDaysLeft <= 0 && (
          <div className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-700" />
              </div>

              <div>
                <h3 className="font-semibold text-red-950">
                  Your trial period has ended
                </h3>

                <p className="mt-1 text-sm text-red-800">
                  Review your subscription to continue using your
                  business workspace.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/subscription"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Review subscription
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Revenue overview */}
        <section className="overflow-hidden rounded-3xl bg-neutral-900 text-white shadow-sm">
          <div className="grid lg:grid-cols-[1.4fr_1fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <ChartBarIcon className="h-5 w-5 text-neutral-200" />
                </div>

                <span className="text-sm font-medium text-neutral-300">
                  Revenue overview
                </span>
              </div>

              <div className="mt-8">
                <p className="text-sm text-neutral-400">
                  Total revenue
                </p>

                <div className="mt-2 flex flex-wrap items-baseline gap-3">
                  <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                    {revenueLoading
                      ? "..."
                      : formatCurrency(totalRevenue)}
                  </h2>

                  {!revenueLoading && hasRevenue && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                      Revenue generated
                    </span>
                  )}
                </div>

                <p className="mt-3 max-w-md text-sm leading-6 text-neutral-400">
                  Track the money generated through your KrownBraids
                  business and monitor your sales performance.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/dashboard/orders"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-200"
                >
                  View orders
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>

                <Link
                  href="/dashboard/products"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Manage products
                </Link>
              </div>
            </div>

            <div className="border-t border-white/10 bg-white/[0.04] p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
              <p className="text-sm font-medium text-neutral-400">
                This month
              </p>

              <div className="mt-3">
                <p className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {revenueLoading
                    ? "..."
                    : formatCurrency(monthRevenue)}
                </p>

                <p className="mt-2 text-sm text-neutral-400">
                  Revenue generated this month
                </p>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-neutral-400">
                    Account status
                  </span>

                  <span className="text-sm font-semibold text-white">
                    {getStatusLabel(status)}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-sm text-neutral-400">
                    Subscription
                  </span>

                  <span className="text-sm font-semibold text-white">
                    {isTrial
                      ? "Free trial"
                      : isPaid
                        ? "Paid plan"
                        : "Not confirmed"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Business overview */}
        <section>
          <SectionHeading
            title="Business overview"
            description="A quick look at your business account and subscription."
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <OverviewCard
              icon={CreditCardIcon}
              label="Current plan"
              value={business?.planName || "No plan selected"}
              description={
                business?.billingCycle
                  ? `${business.billingCycle} billing`
                  : "Your subscription plan"
              }
              iconBackground="bg-neutral-100"
              iconColor="text-neutral-700"
            />

            <OverviewCard
              icon={ClockIcon}
              label={isTrial ? "Trial ends" : "Subscription ends"}
              value={
                business?.subscriptionEndDate
                  ? formatDate(business.subscriptionEndDate)
                  : "Not available"
              }
              description={
                isTrial && trialDaysLeft !== null
                  ? trialDaysLeft > 0
                    ? `${trialDaysLeft} days remaining`
                    : "Trial period ended"
                  : "Your subscription end date"
              }
              iconBackground="bg-neutral-100"
              iconColor="text-neutral-700"
            />

            <OverviewCard
              icon={ShieldCheckIcon}
              label="Business status"
              value={getStatusLabel(status)}
              description="Current account approval status"
              iconBackground="bg-neutral-100"
              iconColor="text-neutral-700"
            />
          </div>
        </section>

        {/* Getting started */}
        {showGettingStarted && (
          <section>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <SectionHeading
                title="Getting started"
                description="Complete these steps to get the most out of your supplier workspace."
              />

              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-600">
                <SparklesIcon className="h-4 w-4" />
                Setup guide
              </span>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100">
                      <step.icon className="h-5 w-5 text-neutral-800" />
                    </div>

                    {step.completed ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <CheckCircleIcon className="h-4 w-4" />
                        Completed
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-neutral-400">
                        STEP 0{index + 1}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-5 font-semibold text-neutral-900">
                    {step.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-neutral-500">
                    {step.description}
                  </p>

                  <Link
                    href={step.href}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 transition hover:text-neutral-600"
                  >
                    {step.action}
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Management */}
        <section>
          <SectionHeading
            title="Manage your business"
            description="Quick access to the tools you need to run your business."
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ManagementCard
              icon={BuildingStorefrontIcon}
              title="Products"
              description="Manage your product catalogue and listings."
              href="/dashboard/products"
              iconBackground="bg-neutral-100"
              iconColor="text-neutral-800"
            />

            <ManagementCard
              icon={ClipboardDocumentListIcon}
              title="Orders"
              description="View and manage customer orders."
              href="/dashboard/orders"
              iconBackground="bg-neutral-100"
              iconColor="text-neutral-800"
            />

            <ManagementCard
              icon={UserCircleIcon}
              title="Business profile"
              description="Update your business details and information."
              href="/dashboard/profile"
              iconBackground="bg-neutral-100"
              iconColor="text-neutral-800"
            />

            <ManagementCard
              icon={BanknotesIcon}
              title="Subscription"
              description="Manage your plan and payment details."
              href="/dashboard/subscription"
              iconBackground="bg-neutral-100"
              iconColor="text-neutral-800"
            />
          </div>
        </section>

        {/* Account information */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                <TruckIcon className="h-5 w-5 text-neutral-700" />
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900">
                  Need help with your supplier account?
                </h3>

                <p className="mt-1 text-sm leading-6 text-neutral-500">
                  Keep your business details and subscription
                  information up to date.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/profile"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-neutral-900 transition hover:text-neutral-600"
            >
              Manage account
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-neutral-200 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-neutral-400">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </p>

            <p className="text-xs font-medium text-neutral-500">
              Supplier Workspace
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}

/* ----------------------------------
   Section heading
---------------------------------- */

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
        {title}
      </h2>

      <p className="mt-1 text-sm leading-6 text-neutral-500">
        {description}
      </p>
    </div>
  );
}

/* ----------------------------------
   Status helpers
---------------------------------- */

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    APPROVED: "Approved",
    ACTIVE: "Active",
    PAYMENT_CONFIRMED: "Payment confirmed",
    PENDING_APPROVAL: "Pending approval",
    REVIEW: "Under review",
    IN_PROGRESS: "In progress",
    REJECTED: "Rejected",
    DECLINED: "Declined",
    SUSPENDED: "Suspended",
  };

  return labels[status?.toUpperCase()] || "In progress";
}

function StatusPill({ status }: { status: string }) {
  const normalized = status?.toUpperCase() || "IN_PROGRESS";

  const styles: Record<string, string> = {
    APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    PAYMENT_CONFIRMED:
      "bg-emerald-50 text-emerald-700 ring-emerald-200",
    PENDING_APPROVAL: "bg-blue-50 text-blue-700 ring-blue-200",
    REVIEW: "bg-blue-50 text-blue-700 ring-blue-200",
    IN_PROGRESS: "bg-amber-50 text-amber-700 ring-amber-200",
    REJECTED: "bg-red-50 text-red-700 ring-red-200",
    DECLINED: "bg-red-50 text-red-700 ring-red-200",
    SUSPENDED: "bg-orange-50 text-orange-700 ring-orange-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
        styles[normalized] ||
        "bg-neutral-100 text-neutral-700 ring-neutral-200"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {getStatusLabel(normalized)}
    </span>
  );
}

/* ----------------------------------
   Overview card
---------------------------------- */

function OverviewCard({
  icon: Icon,
  label,
  value,
  description,
  iconBackground,
  iconColor,
}: {
  icon: typeof CreditCardIcon;
  label: string;
  value: string;
  description: string;
  iconBackground: string;
  iconColor: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-neutral-500">
            {label}
          </p>

          <h3 className="mt-2 break-words text-xl font-bold text-neutral-900">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBackground}`}
        >
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
      </div>

      <p className="mt-3 text-xs text-neutral-500">
        {description}
      </p>
    </div>
  );
}

/* ----------------------------------
   Management card
---------------------------------- */

function ManagementCard({
  icon: Icon,
  title,
  description,
  href,
  iconBackground,
  iconColor,
}: {
  icon: typeof BuildingStorefrontIcon;
  title: string;
  description: string;
  href: string;
  iconBackground: string;
  iconColor: string;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-[190px] flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBackground}`}
        >
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>

        <ArrowUpRightIcon className="h-5 w-5 text-neutral-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-900" />
      </div>

      <div className="mt-5">
        <h3 className="font-semibold text-neutral-900">
          {title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-neutral-500">
          {description}
        </p>
      </div>
    </Link>
  );
}
