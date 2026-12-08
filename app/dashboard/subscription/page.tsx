
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  CheckCircle,
  CalendarDays,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  X,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Clock,
  Package,
  RefreshCw,
  Zap,
  Headphones,
  BarChart3,
  FileBarChart,
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

interface BusinessProfile {
  id: string;
  supplierId: string;
  planName: string | null;
  billingCycle: string | null;
  status: string | null;
  paymentStatus: string | null;
  paymentReference: string | null;
  paymentCompletedAt: string | null;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
}

interface Plan {
  id: number;
  code: string;
  name: string;
  description: string | null;
  monthlyPrice: number;
  yearlyPrice: number;
  popular: boolean;
  active: boolean;
  trialDays: number | null;
  maxProducts: number | null;
  maxOrdersPerMonth: number | null;
  analytics: boolean;
  prioritySupport: boolean;
  advancedReporting: boolean;
}

interface Usage {
  productCount: number;
}

function formatDate(value: string | null): string {
  if (!value) return "—";

  try {
    return new Date(value).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return value;
  }
}

function daysRemaining(endDate: string | null): number | null {
  if (!endDate) return null;

  const end = new Date(endDate).getTime();

  if (Number.isNaN(end)) return null;

  return Math.ceil((end - Date.now()) / (1000 * 60 * 60 * 24));
}

function daysLabel(days: number | null): string {
  if (days === null) return "—";
  if (days <= 0) return "Expired";
  if (days === 1) return "1 day";

  return `${days} days`;
}

function statusBadge(status: string | null): string {
  const s = (status || "").toUpperCase();

  if (s === "APPROVED" || s === "ACTIVE") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }

  if (s === "PAYMENT_CONFIRMED") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }

  if (s === "REJECTED" || s === "DECLINED" || s === "EXPIRED") {
    return "bg-red-50 text-red-700 border-red-200";
  }

  return "bg-amber-50 text-amber-700 border-amber-200";
}

function statusLabel(status: string | null): string {
  const s = (status || "").toUpperCase();

  if (s === "APPROVED" || s === "ACTIVE") return "Active";
  if (s === "PAYMENT_CONFIRMED") return "Awaiting Approval";
  if (s === "PENDING_APPROVAL") return "Pending Approval";
  if (s === "IN_PROGRESS") return "Onboarding";
  if (s === "REJECTED" || s === "DECLINED") return "Rejected";
  if (s === "SUSPENDED") return "Suspended";
  if (s === "EXPIRED") return "Expired";

  return status || "Unknown";
}

function planFeatures(plan: Plan): string[] {
  const features: string[] = [];

  if (plan.maxProducts === null || plan.maxProducts === 0) {
    features.push("Unlimited products");
  } else {
    features.push(`Up to ${plan.maxProducts} products`);
  }

  if (plan.maxOrdersPerMonth === null || plan.maxOrdersPerMonth === 0) {
    features.push("Unlimited orders");
  } else {
    features.push(
      `${plan.maxOrdersPerMonth.toLocaleString("en-GB")} orders/month`
    );
  }

  if (plan.analytics) features.push("Sales analytics");
  if (plan.advancedReporting) features.push("Advanced reporting");
  if (plan.prioritySupport) features.push("Priority support");

  if (plan.trialDays && plan.trialDays > 0) {
    const months = Math.round(plan.trialDays / 30);

    features.push(
      months > 0
        ? `${months}-month free trial`
        : `${plan.trialDays}-day free trial`
    );
  }

  return features;
}

function planRank(plan: Plan | null): number {
  if (!plan) return 0;

  const monthly = Number(plan.monthlyPrice);

  if (monthly === 0) return 1;
  if (monthly < 30) return 2;
  if (monthly < 70) return 3;

  return 4;
}

function canSelectTrial(business: BusinessProfile | null): boolean {
  if (!business) return false;
  if (business.subscriptionStartDate) return false;
  if (business.paymentStatus === "SUCCESS") return false;

  if (business.status === "APPROVED" || business.status === "ACTIVE") {
    return false;
  }

  return true;
}

function isTrialPlan(plan: Plan): boolean {
  return plan.code === "TRIAL" || Number(plan.monthlyPrice) === 0;
}

export default function SubscriptionPage() {
  const [cancellation, setCancellation] = useState<{ paidUntil: string | null; cancelAtPeriodEnd: boolean; ended: boolean } | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [business, setBusiness] = useState<BusinessProfile | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [usage, setUsage] = useState<Usage>({ productCount: 0 });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly"
  );

  const [switching, setSwitching] = useState<number | null>(null);
  const [confirmDowngrade, setConfirmDowngrade] = useState<Plan | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      try {
        const [subRes, plansRes, productsRes, cancellationRes] = await Promise.all([
          fetch("/api/auth/onboarding/me", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/auth/supplier-plans"),
          fetch("/api/auth/products", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/auth/subscription/cancel", {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }).catch(() => null),
        ]);

        if (cancellationRes?.ok) setCancellation(await cancellationRes.json());

        const subData = await subRes.json().catch(() => ({}));
        const plansRaw = await plansRes.json().catch(() => null);
        const productsData = await productsRes.json().catch(() => ({}));

        if (subData.success) {
          setBusiness(subData.data);

          const cycle = subData.data?.billingCycle;

          if (cycle === "yearly" || cycle === "monthly") {
            setBillingCycle(cycle);
          }
        }

        let planList: Plan[] = [];

        if (Array.isArray(plansRaw)) {
          planList = plansRaw;
        } else if (
          plansRaw &&
          Array.isArray((plansRaw as { data?: unknown }).data)
        ) {
          planList = (plansRaw as { data: Plan[] }).data;
        }

        setPlans(planList);

        if (productsData.success && Array.isArray(productsData.data)) {
          setUsage({ productCount: productsData.data.length });
        }
      } catch (err) {
        console.error("Failed to load subscription:", err);
        setError("Failed to load subscription");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const cancelAtPeriodEnd = async () => {
    const token = localStorage.getItem("adminToken");
    if (!token || !window.confirm("Stop renewal at the end of your current paid period?")) return;
    setCancelling(true);
    setActionError(null);
    try {
      const response = await fetch("/api/auth/subscription/cancel", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to schedule cancellation.");
      setCancellation(result);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to schedule cancellation.");
    } finally {
      setCancelling(false);
    }
  };

  const days = business?.subscriptionEndDate
    ? daysRemaining(business.subscriptionEndDate)
    : null;

  const isExpiringSoon = days !== null && days > 0 && days <= 7;
  const isExpired = days !== null && days <= 0;

  const currentPlan = useMemo(
    () => plans.find((p) => p.name === business?.planName) ?? null,
    [plans, business]
  );

  const currentRank = planRank(currentPlan);
  const hasPlan = !!business?.planName;
  const trialAllowed = canSelectTrial(business);

  const handleSelectPlan = async (plan: Plan) => {
    if (!business) return;

    if (plan.name === business.planName && !isExpired) return;

    if (isTrialPlan(plan)) {
      setActionError(
        "The Trial plan cannot be selected here. If you're signing up, complete onboarding first."
      );
      return;
    }

    const targetRank = planRank(plan);

    if (currentPlan && !isExpired && targetRank < currentRank) {
      setConfirmDowngrade(plan);
      return;
    }

    setSwitching(plan.id);
    setPreparing(true);
    setActionError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setActionError("Not authenticated");
        return;
      }

      const supplierId = business.supplierId || business.id;

      if (!supplierId) {
        setActionError(
          "Could not determine your supplier ID. Please sign in again."
        );
        return;
      }

      const res = await fetch(
        "/api/auth/supplier-payment/create-stripe-session",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            supplierId,
            planId: plan.id,
            billingCycle,
            email: business.planName ? undefined : undefined,
          }),
        }
      );

      const payload = await res.json().catch(() => ({}));

      if (!res.ok || !payload.clientSecret) {
        throw new Error(payload.message || "Failed to initialize payment");
      }

      setClientSecret(payload.clientSecret);
      setCheckoutOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSwitching(null);
      setPreparing(false);
    }
  };

  const handleCheckoutComplete = () => {
    setCheckoutOpen(false);
    setClientSecret(null);
    window.location.reload();
  };

  const handleCheckoutClose = () => {
    setCheckoutOpen(false);
    setClientSecret(null);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-neutral-900" />
        <p className="text-sm text-neutral-500">Loading subscription...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Unable to load subscription</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!business) return null;

  const currentProductLimit = currentPlan?.maxProducts ?? null;
  const hasProductLimit =
    currentProductLimit !== null && currentProductLimit > 0;

  return (
    <div className="min-h-full bg-neutral-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 space-y-8">

        {/* Page heading */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-neutral-500 mb-2">
              <CreditCard className="h-4 w-4" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                Account management
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
              Subscription
            </h1>

            <p className="mt-1.5 text-sm text-neutral-500">
              {hasPlan
                ? "Manage your plan, billing and subscription usage."
                : "Choose a plan to start selling on KrownBraids."}
            </p>
          </div>

          {hasPlan && (
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <ShieldCheck className="h-4 w-4 text-neutral-700" />
              Subscription management
            </div>
          )}
        </div>

        {/* Action error */}
        {actionError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span className="flex-1">{actionError}</span>
            <button
              onClick={() => setActionError(null)}
              className="rounded-md p-1 hover:bg-red-100"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Expiry alerts */}
        {isExpiringSoon && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Your subscription expires in {days} day{days === 1 ? "" : "s"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                Renew your subscription to avoid interruption to your products
                and orders.
              </p>
            </div>
          </div>
        )}

        {isExpired && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-red-900">
                Your subscription has expired
              </p>
              <p className="mt-1 text-xs leading-relaxed text-red-800">
                Choose a plan below to renew and restore your subscription.
              </p>
            </div>
          </div>
        )}

        {/* Current subscription overview */}
        <section className="relative overflow-hidden rounded-2xl bg-neutral-950 text-white shadow-sm">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/[0.05] blur-3xl" />
          <div className="absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-white/[0.04] blur-3xl" />

          <div className="relative p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-neutral-300" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-300">
                    {hasPlan ? "Current subscription" : "Subscription overview"}
                  </span>
                </div>

                <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight">
                  {business.planName || "No active plan"}
                </h2>

                <p className="mt-2 text-sm text-neutral-400">
                  {business.billingCycle
                    ? `Billed ${business.billingCycle}`
                    : "Choose a subscription plan to get started."}
                </p>
              </div>

              {business.status && (
                <span
                  className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusBadge(
                    business.status
                  )}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {statusLabel(business.status)}
                </span>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <OverviewStat
                label="Subscription started"
                value={formatDate(business.subscriptionStartDate)}
                icon={<CalendarDays className="h-4 w-4" />}
              />

              <OverviewStat
                label={isExpired ? "Expired on" : "Renewal date"}
                value={formatDate(business.subscriptionEndDate)}
                icon={<RefreshCw className="h-4 w-4" />}
              />

              <OverviewStat
                label="Time remaining"
                value={daysLabel(days)}
                icon={<Clock className="h-4 w-4" />}
                highlight={isExpired || isExpiringSoon}
              />
            </div>
          </div>
        </section>

        {/* Usage and billing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Product usage */}
          {hasProductLimit ? (
            <UsageCard
              label="Product usage"
              used={usage.productCount}
              limit={currentProductLimit}
            />
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    Product usage
                  </p>
                  <p className="mt-2 text-2xl font-bold text-neutral-950">
                    {usage.productCount}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Products currently listed
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                  <Package className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-neutral-100 pt-4">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-medium text-neutral-600">
                  No product limit on your current plan
                </span>
              </div>
            </div>
          )}

          {/* Billing details */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  Billing information
                </h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Your latest payment details
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                <CreditCard className="h-5 w-5" />
              </div>
            </div>

            <div className="space-y-0 divide-y divide-neutral-100">
              {cancellation?.paidUntil && (
                <BillingRow label="Paid through" value={new Date(cancellation.paidUntil).toLocaleString("en-GB", { timeZone: "UTC" }) + " UTC"} />
              )}
              {cancellation?.cancelAtPeriodEnd && !cancellation.ended && (
                <BillingRow label="Automatic renewal" value="Cancellation scheduled" />
              )}
              {cancellation && !cancellation.cancelAtPeriodEnd && !cancellation.ended && (
                <button type="button" onClick={cancelAtPeriodEnd} disabled={cancelling}
                  className="my-3 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-semibold text-neutral-900 disabled:opacity-50">
                  {cancelling ? "Scheduling cancellation…" : "Cancel at end of paid period"}
                </button>
              )}
              <BillingRow
                label="Payment method"
                value="Card"
              />

              <BillingRow
                label="Payment status"
                value={business.paymentStatus || "—"}
                status={
                  business.paymentStatus === "SUCCESS"
                    ? "success"
                    : business.paymentStatus === "PENDING"
                    ? "pending"
                    : undefined
                }
              />

              <BillingRow
                label="Payment reference"
                value={business.paymentReference || "—"}
                mono
              />

              <BillingRow
                label="Last payment"
                value={formatDate(business.paymentCompletedAt)}
              />
            </div>
          </div>
        </div>

        {/* Available plans */}
        {plans.length > 0 && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
              <div>
                <div className="flex items-center gap-2 text-neutral-500 mb-2">
                  <Zap className="h-4 w-4" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                    Flexible options
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950">
                  {hasPlan ? "Explore other plans" : "Choose your plan"}
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  Find the right features and capacity for your business.
                </p>
              </div>

              {/* Billing cycle selector */}
              <div className="inline-flex w-fit items-center rounded-xl border border-neutral-200 bg-white p-1 shadow-sm">
                <button
                  onClick={() => setBillingCycle("monthly")}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                    billingCycle === "monthly"
                      ? "bg-neutral-950 text-white shadow-sm"
                      : "text-neutral-600 hover:text-neutral-950"
                  }`}
                >
                  Monthly
                </button>

                <button
                  onClick={() => setBillingCycle("yearly")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                    billingCycle === "yearly"
                      ? "bg-neutral-950 text-white shadow-sm"
                      : "text-neutral-600 hover:text-neutral-950"
                  }`}
                >
                  Yearly
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      billingCycle === "yearly"
                        ? "bg-white/15 text-white"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    SAVE 17%
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {plans.map((plan) => {
                const isCurrent =
                  plan.name === business.planName &&
                  !isExpired &&
                  days !== null &&
                  days > 0;

                const trialPlan = isTrialPlan(plan);
                const trialBlocked = trialPlan && !trialAllowed;
                const isFree = Number(plan.monthlyPrice) === 0;

                const price =
                  billingCycle === "monthly"
                    ? Number(plan.monthlyPrice)
                    : Number(plan.yearlyPrice);

                const features = planFeatures(plan);
                const targetRank = planRank(plan);

                const isUpgrade =
                  !trialBlocked &&
                  !!currentPlan &&
                  targetRank > currentRank;

                const isDowngrade =
                  !trialBlocked &&
                  !!currentPlan &&
                  !isExpired &&
                  targetRank < currentRank;

                const isSwitching = switching === plan.id;

                const isRenewal =
                  isExpired && plan.name === business.planName;

                let buttonLabel = "Switch to this plan";

                if (isCurrent) buttonLabel = "Current plan";
                else if (trialBlocked) buttonLabel = "Trial used";
                else if (trialPlan && !hasPlan) {
                  buttonLabel = "Trial (signup only)";
                } else if (isRenewal) buttonLabel = "Renew";
                else if (isUpgrade) buttonLabel = "Upgrade";
                else if (isDowngrade) buttonLabel = "Downgrade";

                const disableButton =
                  isCurrent || isSwitching || trialBlocked || trialPlan;

                return (
                  <div
                    key={plan.id}
                    className={`relative flex flex-col rounded-2xl border bg-white p-5 sm:p-6 transition-all ${
                      isCurrent
                        ? "border-neutral-950 ring-1 ring-neutral-950 shadow-md"
                        : trialBlocked || trialPlan
                        ? "border-neutral-200 opacity-70"
                        : "border-neutral-200 hover:border-neutral-400 hover:shadow-md"
                    }`}
                  >
                    {/* Plan labels */}
                    {(isCurrent || (plan.popular && !trialBlocked)) && (
                      <div className="absolute -top-3 left-5">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-wider ${
                            isCurrent
                              ? "bg-emerald-600 text-white"
                              : "bg-neutral-950 text-white"
                          }`}
                        >
                          {isCurrent ? "Your current plan" : "Most popular"}
                        </span>
                      </div>
                    )}

                    {trialBlocked && (
                      <div className="absolute -top-3 left-5">
                        <span className="rounded-full bg-neutral-500 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                          Unavailable
                        </span>
                      </div>
                    )}

                    <div className="mt-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-neutral-950">
                            {plan.name}
                          </h3>

                          <p className="mt-1 min-h-[36px] text-xs leading-relaxed text-neutral-500">
                            {plan.description || "A plan designed to support your business."}
                          </p>
                        </div>

                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                          {isFree ? (
                            <Sparkles className="h-4 w-4" />
                          ) : (
                            <CreditCard className="h-4 w-4" />
                          )}
                        </div>
                      </div>

                      {/* Price */}
                      <div className="mt-5 border-b border-neutral-100 pb-5">
                        {isFree ? (
                          <>
                            <span className="text-3xl font-bold tracking-tight text-neutral-950">
                              Free
                            </span>

                            {plan.trialDays && plan.trialDays > 0 && (
                              <p className="mt-1 text-xs text-neutral-500">
                                For {plan.trialDays} days
                              </p>
                            )}
                          </>
                        ) : (
                          <>
                            <div className="flex items-baseline gap-1">
                              <span className="text-sm font-semibold text-neutral-500">
                                £
                              </span>

                              <span className="text-3xl font-bold tracking-tight text-neutral-950">
                                {price.toFixed(2)}
                              </span>

                              <span className="text-xs text-neutral-500">
                                /{billingCycle === "monthly" ? "month" : "year"}
                              </span>
                            </div>

                            {billingCycle === "yearly" && (
                              <p className="mt-1 text-[11px] text-neutral-500">
                                Billed annually
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Features */}
                    <div className="flex-1 py-5">
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        What&apos;s included
                      </p>

                      <ul className="space-y-3">
                        {features.map((feature, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2.5"
                          >
                            <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                              <CheckCircle className="h-3 w-3" />
                            </span>

                            <span className="text-xs leading-relaxed text-neutral-700">
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action */}
                    <div className="mt-auto">
                      <button
                        disabled={disableButton || preparing}
                        onClick={() => handleSelectPlan(plan)}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold transition-all disabled:cursor-not-allowed ${
                          isCurrent
                            ? "border border-neutral-200 bg-neutral-100 text-neutral-500"
                            : trialBlocked || trialPlan
                            ? "bg-neutral-100 text-neutral-400"
                            : isDowngrade
                            ? "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50"
                            : "bg-neutral-950 text-white hover:bg-neutral-800"
                        }`}
                      >
                        {isSwitching ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Preparing checkout...
                          </>
                        ) : (
                          <>
                            {isUpgrade && <TrendingUp className="h-4 w-4" />}
                            {isDowngrade && (
                              <TrendingDown className="h-4 w-4" />
                            )}
                            {buttonLabel}
                            {!disableButton && (
                              <ArrowRight className="h-3.5 w-3.5" />
                            )}
                          </>
                        )}
                      </button>

                      {trialBlocked && (
                        <p className="mt-3 text-center text-[10px] leading-relaxed text-neutral-500">
                          {business.paymentStatus === "SUCCESS"
                            ? "Free trial is for new accounts only."
                            : "Your free trial has already been used."}
                        </p>
                      )}

                      {trialPlan && !trialBlocked && !hasPlan && (
                        <p className="mt-3 text-center text-[10px] leading-relaxed text-neutral-500">
                          Free trial is only available during signup.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* No plans */}
        {plans.length === 0 && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-8 sm:p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
              <CreditCard className="h-6 w-6" />
            </div>

            <h3 className="mt-4 text-base font-bold text-neutral-900">
              No plans available
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
              There are currently no subscription plans available. Please try
              again later or contact our support team.
            </p>

            <a
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
            >
              Contact support
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {/* Support section */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 sm:p-6">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
              <Headphones className="h-5 w-5" />
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-bold text-neutral-900">
                Need help with your subscription?
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                Our support team can help with plan changes, payment methods
                and billing questions.
              </p>
            </div>

            <a
              href="/contact?subject=subscription"
              className="inline-flex w-fit flex-shrink-0 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-50"
            >
              Contact support
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>
      </div>

      {/* Downgrade confirmation modal */}
      {confirmDowngrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <button
            type="button"
            aria-label="Close downgrade dialog"
            className="absolute inset-0 cursor-default"
            onClick={() => setConfirmDowngrade(null)}
          />

          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
            <div className="p-6 sm:p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <TrendingDown className="h-5 w-5" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-neutral-950">
                Downgrade to {confirmDowngrade.name}?
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                Downgrading is a billing change we handle manually so you
                don&apos;t lose access before your current subscription period ends.
              </p>

              <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                  Scheduled change date
                </p>

                <p className="mt-1 text-sm font-semibold text-neutral-900">
                  {formatDate(business.subscriptionEndDate)}
                </p>
              </div>

              <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2">
                <button
                  onClick={() => setConfirmDowngrade(null)}
                  className="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                >
                  Cancel
                </button>

                <a
                  href={`/contact?subject=downgrade&plan=${encodeURIComponent(
                    confirmDowngrade.name
                  )}`}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 py-3 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  Contact support
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stripe embedded checkout */}
      {checkoutOpen && clientSecret && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5 backdrop-blur-sm"
          onClick={handleCheckoutClose}
        >
          <div
            className="relative flex w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            style={{ maxHeight: "92vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-shrink-0 items-center justify-between border-b border-neutral-200 px-5 py-4 sm:px-6">
              <div>
                <h3 className="text-base font-bold text-neutral-950">
                  Complete your payment
                </h3>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Secure checkout powered by Stripe
                </p>
              </div>

              <button
                type="button"
                onClick={handleCheckoutClose}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Close checkout"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-4">
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{
                  clientSecret,
                  onComplete: handleCheckoutComplete,
                }}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>

            <div className="flex flex-shrink-0 items-center justify-center gap-2 border-t border-neutral-100 px-4 py-3 text-[10px] text-neutral-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Your payment is processed securely
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Overview stat ───

function OverviewStat({
  label,
  value,
  icon,
  highlight,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
      <div className="flex items-center gap-2 text-neutral-400">
        {icon}
        <span className="text-[10px] font-medium uppercase tracking-wider">
          {label}
        </span>
      </div>

      <p
        className={`mt-3 text-sm font-semibold ${
          highlight ? "text-amber-300" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

// ─── Billing row ───

function BillingRow({
  label,
  value,
  mono,
  status,
}: {
  label: string;
  value: string;
  mono?: boolean;
  status?: "success" | "pending";
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="text-xs text-neutral-500">{label}</span>

      <span
        className={`max-w-[60%] truncate text-right text-xs font-medium ${
          mono ? "font-mono text-[10px]" : ""
        } ${
          status === "success"
            ? "text-emerald-700"
            : status === "pending"
            ? "text-amber-700"
            : "text-neutral-900"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Usage card ───

function UsageCard({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number;
}) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const isWarning = pct >= 80;
  const isFull = used >= limit;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold text-neutral-950">
            {used.toLocaleString("en-GB")}
            <span className="ml-1 text-sm font-medium text-neutral-400">
              / {limit.toLocaleString("en-GB")}
            </span>
          </p>

          <p className="mt-1 text-xs text-neutral-500">
            Products currently listed
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
          <Package className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-medium text-neutral-500">
            Usage
          </span>

          <span
            className={`text-[10px] font-bold ${
              isFull
                ? "text-red-600"
                : isWarning
                ? "text-amber-600"
                : "text-neutral-700"
            }`}
          >
            {pct}%
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
          <div
            className={`h-full rounded-full transition-all ${
              isFull
                ? "bg-red-500"
                : isWarning
                ? "bg-amber-500"
                : "bg-neutral-900"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {isWarning && (
        <div
          className={`mt-4 flex items-start gap-2 rounded-lg p-3 ${
            isFull
              ? "bg-red-50 text-red-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />

          <p className="text-[10px] leading-relaxed">
            {isFull
              ? "You've reached your product limit. Upgrade your plan to add more products."
              : "You're approaching your product limit. Consider upgrading your plan."}
          </p>
        </div>
      )}
    </div>
  );
}
