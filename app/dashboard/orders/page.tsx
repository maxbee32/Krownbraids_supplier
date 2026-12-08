
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MagnifyingGlassIcon,
  EyeIcon,
  TruckIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  FunnelIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ArrowPathIcon,
  PhotoIcon,
  ShoppingBagIcon,
  BanknotesIcon,
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowUpRightIcon,
  CubeIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { OrderDetailDrawer } from "./OrderDetailDrawer";

/* ─────────────────────────────────────────
   Types
   ───────────────────────────────────────── */

type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface Order {
  id: string;
  reference: string;
  status: OrderStatus;
  customer: {
    name: string;
    email: string;
    phone: string | null;
  };
  items: Array<{
    id: string;
    productName: string;
    sku: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    imageUrl?: string | null;
    baseCommissionRate?: number;
    categoryCommissionRate?: number;
    commissionAmount?: number;
    supplierPayout?: number;
  }>;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  total: number;
  currency: string;
  shippingAddress: {
    line1: string;
    line2?: string | null;
    city: string;
    state: string | null;
    postalCode: string;
    country: string;
  };
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  itemCount?: number;
  thumbnailUrl?: string | null;
  firstItemName?: string | null;
  fulfilledAt?: string | null;
  trackingNumber?: string | null;
  totalCommission?: number;
  totalSupplierPayout?: number;
}

type StatusFilter =
  | "ALL"
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

/* ─────────────────────────────────────────
   Image proxy
   ───────────────────────────────────────── */

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return "";
  if (url.startsWith("/api/uploads/")) return url;
  if (url.startsWith("blob:")) return url;
  if (url.startsWith("data:")) return url;

  const suppliersIdx = url.indexOf("/images/suppliers/");

  if (suppliersIdx !== -1) {
    const rest = url.substring(
      suppliersIdx + "/images/suppliers/".length
    );

    const clean = rest.startsWith("products/")
      ? rest.slice("products/".length)
      : rest;

    return `/api/uploads/${clean}`;
  }

  const uploadsProductsIdx = url.indexOf("/uploads/products/");

  if (uploadsProductsIdx !== -1) {
    return `/api/uploads/${url.substring(
      uploadsProductsIdx + "/uploads/products/".length
    )}`;
  }

  if (url.startsWith("/uploads/")) return `/api${url}`;
  if (url.startsWith("uploads/")) return `/api/${url}`;

  const bareMatch = url.match(
    /^\/?([a-zA-Z0-9_-]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (bareMatch) {
    return `/api/uploads/${bareMatch[1]}/${bareMatch[2]}`;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return url;
};

/* ─────────────────────────────────────────
   Status normalisation
   ───────────────────────────────────────── */

function normalizeStatus(
  raw: string | undefined | null
): OrderStatus {
  switch ((raw || "").toUpperCase()) {
    case "PAID":
    case "PROCESSING":
      return "PROCESSING";

    case "FULFILLED":
    case "SHIPPED":
      return "SHIPPED";

    case "DELIVERED":
      return "DELIVERED";

    case "CANCELLED":
    case "REFUNDED":
      return "CANCELLED";

    case "PENDING_PAYMENT":
    case "PENDING":
    default:
      return "PENDING";
  }
}

interface OrderItemResponse {
  baseCommissionRate?: number | string | null;
  categoryCommissionRate?: number | string | null;
  commissionAmount?: number | string | null;
  imageUrl?: string | null;
  lineTotal?: number | string | null;
  productName?: string | null;
  quantity?: number | string | null;
  supplierPayout?: number | string | null;
  unitPrice?: number | string | null;
}

interface OrderResponse {
  createdAt?: string | null;
  currency?: string | null;
  firstItemName?: string | null;
  fulfilledAt?: string | null;
  id: number | string;
  itemCount?: number;
  items?: OrderItemResponse[];
  orderNumber: string;
  paidAt?: string | null;
  shipping?: number | string | null;
  shippingAddress?: string | null;
  shippingCity?: string | null;
  shippingCountry?: string | null;
  shippingName?: string | null;
  shippingNotes?: string | null;
  shippingPhone?: string | null;
  shippingPostalCode?: string | null;
  status: string;
  subtotal?: number | string | null;
  thumbnailUrl?: string | null;
  total?: number | string | null;
  totalCommission?: number | string | null;
  totalSupplierPayout?: number | string | null;
  trackingNumber?: string | null;
}

function mapSummary(raw: OrderResponse): Order {
  return {
    id: String(raw.id),
    reference: raw.orderNumber,
    status: normalizeStatus(raw.status),
    customer: {
      name: raw.shippingName ?? "",
      email: "",
      phone: raw.shippingPhone ?? null,
    },
    items: [],
    subtotal: 0,
    shippingFee: 0,
    taxAmount: 0,
    total: Number(raw.total) || 0,
    currency: raw.currency ?? "GBP",
    shippingAddress: {
      line1: "",
      line2: null,
      city: raw.shippingCity ?? "",
      state: null,
      postalCode: raw.shippingPostalCode ?? "",
      country: raw.shippingCountry ?? "",
    },
    notes: null,
    createdAt: raw.createdAt ?? "",
    updatedAt:
      raw.fulfilledAt ?? raw.paidAt ?? raw.createdAt ?? "",
    itemCount: raw.itemCount ?? 0,
    thumbnailUrl: proxyImageUrl(raw.thumbnailUrl ?? null),
    firstItemName: raw.firstItemName ?? null,
    fulfilledAt: raw.fulfilledAt ?? null,
    trackingNumber: raw.trackingNumber ?? null,
    totalCommission: Number(raw.totalCommission) || 0,
    totalSupplierPayout: Number(raw.totalSupplierPayout) || 0,
  };
}

function mapDetail(raw: OrderResponse): Order {
  const items = Array.isArray(raw.items)
    ? raw.items.map((it, i) => ({
        id: `${raw.orderNumber}-${i}`,
        productName: it.productName ?? "Item",
        sku: null,
        quantity: Number(it.quantity) || 0,
        unitPrice: Number(it.unitPrice) || 0,
        subtotal: Number(it.lineTotal) || 0,
        imageUrl: proxyImageUrl(it.imageUrl ?? null),
        baseCommissionRate:
          Number(it.baseCommissionRate) || 0,
        categoryCommissionRate:
          Number(it.categoryCommissionRate) || 0,
        commissionAmount: Number(it.commissionAmount) || 0,
        supplierPayout: Number(it.supplierPayout) || 0,
      }))
    : [];

  return {
    id: String(raw.id),
    reference: raw.orderNumber,
    status: normalizeStatus(raw.status),
    customer: {
      name: raw.shippingName ?? "",
      email: "",
      phone: raw.shippingPhone ?? null,
    },
    items,
    subtotal: Number(raw.subtotal) || 0,
    shippingFee: Number(raw.shipping) || 0,
    taxAmount: 0,
    total: Number(raw.total) || 0,
    currency: raw.currency ?? "GBP",
    shippingAddress: {
      line1: raw.shippingAddress ?? "",
      line2: null,
      city: raw.shippingCity ?? "",
      state: null,
      postalCode: raw.shippingPostalCode ?? "",
      country: raw.shippingCountry ?? "",
    },
    notes: raw.shippingNotes ?? null,
    createdAt: raw.createdAt ?? "",
    updatedAt:
      raw.fulfilledAt ?? raw.paidAt ?? raw.createdAt ?? "",
    itemCount: items.length,
    thumbnailUrl: proxyImageUrl(raw.thumbnailUrl ?? null),
    firstItemName:
      raw.firstItemName ?? items[0]?.productName ?? null,
    fulfilledAt: raw.fulfilledAt ?? null,
    trackingNumber: raw.trackingNumber ?? null,
    totalCommission: Number(raw.totalCommission) || 0,
    totalSupplierPayout: Number(raw.totalSupplierPayout) || 0,
  };
}

const STATUS_TO_BACKEND: Record<
  StatusFilter,
  string | undefined
> = {
  ALL: undefined,
  PENDING: "PENDING_PAYMENT",
  PROCESSING: "PAID",
  SHIPPED: "FULFILLED",
  DELIVERED: "FULFILLED",
  CANCELLED: "CANCELLED",
};

/* ─────────────────────────────────────────
   Display helpers
   ───────────────────────────────────────── */

function formatDate(value: string | null): string {
  if (!value) return "—";

  try {
    return new Date(value).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return value;
  }
}

function money(value: number): string {
  return `£${Number(value).toFixed(2)}`;
}

function statusLabel(status: Order["status"]): string {
  switch (status) {
    case "PENDING":
      return "Pending";

    case "PROCESSING":
      return "Processing";

    case "SHIPPED":
      return "Shipped";

    case "DELIVERED":
      return "Delivered";

    case "CANCELLED":
      return "Cancelled";
  }
}

function statusBadge(status: Order["status"]): string {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";

    case "SHIPPED":
      return "bg-blue-50 text-blue-700 border-blue-200";

    case "PROCESSING":
      return "bg-amber-50 text-amber-700 border-amber-200";

    case "PENDING":
      return "bg-orange-50 text-orange-700 border-orange-200";

    case "CANCELLED":
      return "bg-red-50 text-red-700 border-red-200";
  }
}

function StatusIcon({
  status,
}: {
  status: Order["status"];
}) {
  const className = "h-3.5 w-3.5";

  switch (status) {
    case "DELIVERED":
      return <CheckCircleIcon className={className} />;

    case "SHIPPED":
      return <TruckIcon className={className} />;

    case "PROCESSING":
      return <ClockIcon className={className} />;

    case "PENDING":
      return <ClockIcon className={className} />;

    case "CANCELLED":
      return <XCircleIcon className={className} />;
  }
}

/* ─────────────────────────────────────────
   Revenue trend helpers
   ───────────────────────────────────────── */

interface DayBucket {
  date: Date;
  revenue: number;
  count: number;
}

function buildDailySeries(
  orders: Order[],
  days: number
): DayBucket[] {
  const buckets: DayBucket[] = [];
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    buckets.push({
      date,
      revenue: 0,
      count: 0,
    });
  }

  for (const order of orders) {
    if (order.status === "CANCELLED") continue;
    if (!order.createdAt) continue;

    const created = new Date(order.createdAt);
    created.setHours(0, 0, 0, 0);

    const bucket = buckets.find(
      (item) => item.date.getTime() === created.getTime()
    );

    if (bucket) {
      bucket.revenue += order.total;
      bucket.count += 1;
    }
  }

  return buckets;
}

/* ─────────────────────────────────────────
   Filter configuration
   ───────────────────────────────────────── */

const FILTERS: {
  value: StatusFilter;
  label: string;
}[] = [
  { value: "ALL", label: "All orders" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

/* ─────────────────────────────────────────
   Page
   ───────────────────────────────────────── */

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(
    null
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [selected, setSelected] = useState<Order | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  /* ---------- Load list ---------- */

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not signed in");
      }

      const qs = new URLSearchParams();
      const backendStatus = STATUS_TO_BACKEND[filter];

      if (backendStatus) {
        qs.set("status", backendStatus);
      }

      qs.set("page", String(page));
      qs.set("size", "20");

      const res = await fetch(
        `/api/auth/payments/marketplace/supplier/orders?${qs.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));

        throw new Error(
          json.error || `Failed to load orders (${res.status})`
        );
      }

      const json = await res.json();
      const content = (json.content ?? []).map(mapSummary);

      setOrders(content);
      setTotalPages(json.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  useEffect(() => {
    const pending = window.setTimeout(loadOrders, 0);
    return () => window.clearTimeout(pending);
  }, [loadOrders]);

  /* ---------- Drawer ---------- */

  const openDrawer = async (order: Order) => {
    setSelected(order);
    setDrawerOpen(true);

    try {
      const token = localStorage.getItem("adminToken");

      const res = await fetch(
        `/api/auth/payments/marketplace/supplier/orders/${encodeURIComponent(
          order.reference
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token ?? ""}`,
          },
          cache: "no-store",
        }
      );

      if (res.ok) {
        const full = await res.json();
        setSelected(mapDetail(full));
      }
    } catch {
      // Keep summary view if detail fetch fails.
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setSelected(null), 200);
  };

  /* ---------- Fulfil ---------- */

  const handleFulfil = async (
    orderNumber: string,
    trackingNumber: string
  ) => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      throw new Error("Not signed in");
    }

    try {
      const res = await fetch(
        `/api/auth/payments/marketplace/supplier/orders/${encodeURIComponent(
          orderNumber
        )}/fulfil`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            trackingNumber: trackingNumber || null,
          }),
        }
      );

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));

        throw new Error(
          json.error || `Failed to fulfil (${res.status})`
        );
      }

      closeDrawer();
      setFilter("SHIPPED");
      setPage(0);

      setSuccessBanner(
        `Order ${orderNumber} marked as shipped`
      );

      setTimeout(() => setSuccessBanner(null), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not fulfil order");
      throw err;
    }
  };

  /* ---------- Search ---------- */

  const filtered = orders.filter((order) => {
    const query = search.toLowerCase().trim();

    if (!query) return true;

    return (
      (order.reference ?? "").toLowerCase().includes(query) ||
      order.customer.name.toLowerCase().includes(query) ||
      (order.firstItemName ?? "").toLowerCase().includes(query)
    );
  });

  /* ---------- Stats ---------- */

  const stats = useMemo(() => {
    const active = orders.filter(
      (order) => order.status !== "CANCELLED"
    );

    const revenue = active.reduce(
      (sum, order) => sum + order.total,
      0
    );

    const avgOrder =
      active.length > 0 ? revenue / active.length : 0;

    return {
      total: orders.length,
      pending: orders.filter(
        (order) =>
          order.status === "PENDING" ||
          order.status === "PROCESSING"
      ).length,
      shipped: orders.filter(
        (order) => order.status === "SHIPPED"
      ).length,
      delivered: orders.filter(
        (order) => order.status === "DELIVERED"
      ).length,
      revenue,
      avgOrder,
    };
  }, [orders]);

  const series = useMemo(
    () => buildDailySeries(orders, 14),
    [orders]
  );

  const last7 = series
    .slice(-7)
    .reduce((sum, bucket) => sum + bucket.revenue, 0);

  const prev7 = series
    .slice(0, 7)
    .reduce((sum, bucket) => sum + bucket.revenue, 0);

  const trendPct =
    prev7 > 0
      ? ((last7 - prev7) / prev7) * 100
      : last7 > 0
      ? 100
      : 0;

  const isUp = trendPct >= 0;

  const totalPeriodOrders = series.reduce(
    (sum, bucket) => sum + bucket.count,
    0
  );

  const clearSearch = () => setSearch("");

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

      {/* ─────────────────────────────
          Page header
      ───────────────────────────── */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-neutral-400">
            <ShoppingBagIcon className="h-4 w-4" />
            <span>Store management</span>
            <span>/</span>
            <span className="text-neutral-700">Orders</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Orders
          </h1>

          <p className="mt-1 text-sm text-neutral-500">
            Manage customer purchases, track fulfilment and monitor
            your sales.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 shadow-sm transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <ArrowPathIcon
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh orders
        </button>
      </div>

      {/* ─────────────────────────────
          Notifications
      ───────────────────────────── */}

      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <XCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-semibold text-red-800">
                Something went wrong
              </p>
              <p className="mt-0.5 text-xs text-red-700">
                {error}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 self-start rounded-lg px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 sm:self-center"
          >
            <ArrowPathIcon className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      )}

      {successBanner && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircleIcon className="h-5 w-5 text-emerald-700" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-emerald-800">
              Order updated
            </p>
            <p className="mt-0.5 text-xs text-emerald-700">
              {successBanner}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="rounded-lg p-1.5 text-emerald-700 transition hover:bg-emerald-100"
            aria-label="Dismiss notification"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ─────────────────────────────
          Revenue overview
      ───────────────────────────── */}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* Revenue chart */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100">
                  <BanknotesIcon className="h-4 w-4 text-neutral-700" />
                </div>

                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Revenue overview
                </p>
              </div>

              <h2 className="mt-4 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                {money(last7 + prev7)}
              </h2>

              <p className="mt-1 text-xs text-neutral-500">
                Total revenue over the last 14 days
              </p>
            </div>

            <div
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                isUp
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {isUp ? (
                <ArrowTrendingUpIcon className="h-3.5 w-3.5" />
              ) : (
                <ArrowTrendingDownIcon className="h-3.5 w-3.5" />
              )}

              {isUp ? "+" : ""}
              {trendPct.toFixed(1)}%
            </div>
          </div>

          <div className="mt-7">
            <Sparkline
              data={series.map((bucket) => bucket.revenue)}
            />
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
            <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
              <CalendarDaysIcon className="h-3.5 w-3.5" />
              {formatDate(
                series[0]?.date.toISOString() ?? null
              )}
            </div>

            <p className="text-[11px] font-medium text-neutral-500">
              Today
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-neutral-50 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Last 7 days
              </p>
              <p className="mt-1 text-base font-bold text-neutral-900">
                {money(last7)}
              </p>
            </div>

            <div className="rounded-xl bg-neutral-50 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Previous 7 days
              </p>
              <p className="mt-1 text-base font-bold text-neutral-900">
                {money(prev7)}
              </p>
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <StatBox
            label="Awaiting action"
            value={String(stats.pending)}
            subtitle="Pending and processing"
            icon={<ClockIcon className="h-5 w-5" />}
            accent="orange"
          />

          <StatBox
            label="Average order"
            value={money(stats.avgOrder)}
            subtitle="Per active order"
            icon={<BanknotesIcon className="h-5 w-5" />}
          />

          <StatBox
            label="Orders in period"
            value={String(totalPeriodOrders)}
            subtitle="Last 14 days"
            icon={<ShoppingBagIcon className="h-5 w-5" />}
          />

          <StatBox
            label="Delivered"
            value={String(stats.delivered)}
            subtitle="Completed orders"
            icon={<CheckCircleIcon className="h-5 w-5" />}
            accent="green"
          />
        </div>
      </div>

      {/* ─────────────────────────────
          Order status overview
      ───────────────────────────── */}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-neutral-900">
              Order status
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Overview of orders on this page
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatusSummary
            label="Pending"
            value={orders.filter(
              (order) => order.status === "PENDING"
            ).length}
            icon={<ClockIcon className="h-4 w-4" />}
            color="orange"
            onClick={() => {
              setFilter("PENDING");
              setPage(0);
            }}
          />

          <StatusSummary
            label="Processing"
            value={orders.filter(
              (order) => order.status === "PROCESSING"
            ).length}
            icon={<ArrowPathIcon className="h-4 w-4" />}
            color="amber"
            onClick={() => {
              setFilter("PROCESSING");
              setPage(0);
            }}
          />

          <StatusSummary
            label="Shipped"
            value={stats.shipped}
            icon={<TruckIcon className="h-4 w-4" />}
            color="blue"
            onClick={() => {
              setFilter("SHIPPED");
              setPage(0);
            }}
          />

          <StatusSummary
            label="Delivered"
            value={stats.delivered}
            icon={<CheckCircleIcon className="h-4 w-4" />}
            color="green"
            onClick={() => {
              setFilter("DELIVERED");
              setPage(0);
            }}
          />
        </div>
      </div>

      {/* ─────────────────────────────
          Orders section
      ───────────────────────────── */}

      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">

        {/* Section heading */}
        <div className="flex flex-col gap-3 border-b border-neutral-200 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-neutral-900">
                All orders
              </h2>

              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-600">
                {filtered.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-neutral-500">
              View customer purchases and manage fulfilment.
            </p>
          </div>

          <div className="text-xs text-neutral-400">
            Showing {filtered.length} of {orders.length} orders on this page
          </div>
        </div>

        {/* Search */}
        <div className="space-y-4 border-b border-neutral-100 p-4 sm:px-6">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />

            <input
              type="text"
              placeholder="Search by order reference, customer or product..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-10 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/5"
            />

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral-400 transition hover:bg-neutral-200 hover:text-neutral-900"
                aria-label="Clear search"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <div className="flex shrink-0 items-center gap-1.5 text-neutral-400">
              <FunnelIcon className="h-4 w-4" />
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider sm:block">
                Filter
              </span>
            </div>

            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1">
              {FILTERS.map((item) => {
                const active = filter === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setFilter(item.value);
                      setPage(0);
                    }}
                    className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-neutral-900 bg-neutral-900 text-white"
                        : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="space-y-3 p-4 sm:p-6">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4 rounded-xl border border-neutral-100 p-4"
              >
                <div className="h-12 w-12 shrink-0 rounded-xl bg-neutral-100" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3 w-28 rounded bg-neutral-100" />
                  <div className="h-2.5 w-44 max-w-full rounded bg-neutral-100" />
                </div>

                <div className="hidden h-7 w-20 rounded-full bg-neutral-100 sm:block" />
                <div className="h-4 w-16 rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyOrders
            hasSearch={Boolean(search)}
            hasFilter={filter !== "ALL"}
            onClear={() => {
              setSearch("");
              setFilter("ALL");
              setPage(0);
            }}
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px]">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                    <th className="w-16 px-6 py-3.5">
                      Product
                    </th>
                    <th className="px-4 py-3.5">Order details</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Total</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-neutral-100">
                  {filtered.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-neutral-50/80"
                    >
                      <td className="px-6 py-4">
                        <ProductThumbnail
                          url={order.thumbnailUrl}
                          name={order.firstItemName}
                        />
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-mono text-xs font-semibold text-neutral-900">
                          {order.reference}
                        </p>

                        <p className="mt-1 max-w-[190px] truncate text-xs text-neutral-500">
                          {order.firstItemName || "Product order"}

                          {(order.itemCount ?? 0) > 1 &&
                            ` +${(order.itemCount ?? 1) - 1} more`}
                        </p>

                        <p className="mt-1 text-[10px] text-neutral-400">
                          {order.itemCount ?? 0}{" "}
                          {(order.itemCount ?? 0) === 1
                            ? "item"
                            : "items"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="max-w-[170px] truncate text-sm font-medium text-neutral-800">
                          {order.customer.name || "Customer"}
                        </p>

                        <p className="mt-1 text-xs text-neutral-500">
                          {order.customer.phone || "No phone provided"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-xs font-medium text-neutral-700">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-right">
                        <p className="text-sm font-bold tabular-nums text-neutral-900">
                          {money(order.total)}
                        </p>

                        {(order.totalSupplierPayout ?? 0) > 0 &&
                          order.totalSupplierPayout !== order.total && (
                            <p className="mt-1 text-[10px] font-medium tabular-nums text-emerald-700">
                              You earn{" "}
                              {money(order.totalSupplierPayout ?? 0)}
                            </p>
                          )}
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openDrawer(order)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
                        >
                          <EyeIcon className="h-3.5 w-3.5" />
                          View order
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile order cards */}
            <div className="space-y-3 p-3 md:hidden">
              {filtered.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300"
                >
                  <div className="flex items-start gap-3">
                    <ProductThumbnail
                      url={order.thumbnailUrl}
                      name={order.firstItemName}
                      size="large"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="truncate font-mono text-xs font-bold text-neutral-900">
                          {order.reference}
                        </p>

                        <StatusBadge status={order.status} />
                      </div>

                      <p className="mt-1 truncate text-sm font-medium text-neutral-800">
                        {order.firstItemName || "Product order"}
                      </p>

                      <p className="mt-1 text-xs text-neutral-500">
                        {(order.itemCount ?? 0)}{" "}
                        {(order.itemCount ?? 0) === 1 ? "item" : "items"}
                        {(order.itemCount ?? 0) > 1 &&
                          ` · +${(order.itemCount ?? 1) - 1} more`}
                      </p>
                    </div>
                  </div>

                  <div className="my-3 border-t border-neutral-100" />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                        Customer
                      </p>
                      <p className="mt-1 truncate text-xs font-semibold text-neutral-800">
                        {order.customer.name || "Customer"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                        Order date
                      </p>
                      <p className="mt-1 text-xs font-semibold text-neutral-800">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                        Order total
                      </p>
                      <p className="mt-1 text-sm font-bold tabular-nums text-neutral-900">
                        {money(order.total)}
                      </p>
                    </div>

                    {(order.totalSupplierPayout ?? 0) > 0 &&
                      order.totalSupplierPayout !== order.total && (
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                            Your earnings
                          </p>
                          <p className="mt-1 text-sm font-bold tabular-nums text-emerald-700">
                            {money(order.totalSupplierPayout ?? 0)}
                          </p>
                        </div>
                      )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openDrawer(order)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                  >
                    <EyeIcon className="h-4 w-4" />
                    View order details
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-neutral-200 bg-neutral-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-center text-xs text-neutral-500 sm:text-left">
              Page{" "}
              <span className="font-semibold text-neutral-900">
                {page + 1}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-neutral-900">
                {totalPages}
              </span>
            </p>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.max(0, current - 1))
                }
                disabled={page === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(totalPages - 1, current + 1)
                  )
                }
                disabled={page >= totalPages - 1}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Order detail drawer */}
      <OrderDetailDrawer
        order={selected}
        isOpen={drawerOpen}
        onClose={closeDrawer}
        onFulfil={handleFulfil}
      />
    </div>
  );
}

/* ─────────────────────────────────────────
   Sparkline
   ───────────────────────────────────────── */

function Sparkline({
  data,
  width = 400,
  height = 65,
}: {
  data: number[];
  width?: number;
  height?: number;
}) {
  if (data.length === 0) return null;

  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;

  const stepX = width / (data.length - 1 || 1);

  const points = data.map((value, index) => {
    const x = index * stepX;
    const y = height - ((value - min) / range) * height;

    return { x, y };
  });

  const linePath = points
    .map((point, index) =>
      index === 0
        ? `M ${point.x} ${point.y}`
        : `L ${point.x} ${point.y}`
    )
    .join(" ");

  const fillPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  const last = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      preserveAspectRatio="none"
      style={{ height: `${height}px` }}
      role="img"
      aria-label="Revenue trend over the last 14 days"
    >
      <defs>
        <linearGradient
          id="revenueGradient"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#171717"
            stopOpacity="0.14"
          />
          <stop
            offset="100%"
            stopColor="#171717"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>

      <path d={fillPath} fill="url(#revenueGradient)" />

      <path
        d={linePath}
        fill="none"
        stroke="#171717"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />

      <circle
        cx={last.x}
        cy={last.y}
        r="3.5"
        fill="#171717"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────
   Stat box
   ───────────────────────────────────────── */

function StatBox({
  label,
  value,
  subtitle,
  icon,
  accent,
}: {
  label: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: "orange" | "green";
}) {
  const iconStyle =
    accent === "orange"
      ? "bg-orange-50 text-orange-600"
      : accent === "green"
      ? "bg-emerald-50 text-emerald-600"
      : "bg-neutral-100 text-neutral-700";

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
          {label}
        </p>

        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 truncate text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
        {value}
      </p>

      {subtitle && (
        <p className="mt-1 truncate text-[10px] text-neutral-400">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   Status summary
   ───────────────────────────────────────── */

function StatusSummary({
  label,
  value,
  icon,
  color,
  onClick,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: "orange" | "amber" | "blue" | "green";
  onClick: () => void;
}) {
  const styles = {
    orange: {
      icon: "bg-orange-50 text-orange-600",
      number: "text-orange-700",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600",
      number: "text-amber-700",
    },
    blue: {
      icon: "bg-blue-50 text-blue-600",
      number: "text-blue-700",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600",
      number: "text-emerald-700",
    },
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-w-0 items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 text-left transition hover:border-neutral-400 hover:shadow-sm sm:p-4"
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles[color].icon}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
          {label}
        </p>

        <p className={`mt-1 text-lg font-bold ${styles[color].number}`}>
          {value}
        </p>
      </div>

      <ArrowUpRightIcon className="hidden h-4 w-4 shrink-0 text-neutral-300 transition group-hover:text-neutral-700 sm:block" />
    </button>
  );
}

/* ─────────────────────────────────────────
   Product thumbnail
   ───────────────────────────────────────── */

function ProductThumbnail({
  url,
  name,
  size = "normal",
}: {
  url?: string | null;
  name?: string | null;
  size?: "normal" | "large";
}) {
  const dimensions =
    size === "large" ? "h-16 w-16 rounded-xl" : "h-11 w-11 rounded-lg";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-neutral-200 bg-neutral-100 ${dimensions}`}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={name || "Product"}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <PhotoIcon
          className={`text-neutral-300 ${
            size === "large" ? "h-7 w-7" : "h-5 w-5"
          }`}
        />
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   Status badge
   ───────────────────────────────────────── */

function StatusBadge({
  status,
}: {
  status: Order["status"];
}) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusBadge(
        status
      )}`}
    >
      <StatusIcon status={status} />
      {statusLabel(status)}
    </span>
  );
}

/* ─────────────────────────────────────────
   Empty orders
   ───────────────────────────────────────── */

function EmptyOrders({
  hasSearch,
  hasFilter,
  onClear,
}: {
  hasSearch: boolean;
  hasFilter: boolean;
  onClear: () => void;
}) {
  const filtered = hasSearch || hasFilter;

  return (
    <div className="px-5 py-16 text-center sm:py-20">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100">
        {filtered ? (
          <FunnelIcon className="h-7 w-7 text-neutral-400" />
        ) : (
          <CubeIcon className="h-7 w-7 text-neutral-400" />
        )}
      </div>

      <h3 className="mt-5 text-base font-bold text-neutral-900">
        {filtered ? "No matching orders" : "No orders yet"}
      </h3>

      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-neutral-500">
        {filtered
          ? "We couldn't find any orders matching your search or selected status. Try changing your filters."
          : "When customers purchase your products, their orders will appear here."}
      </p>

      {filtered && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          <XMarkIcon className="h-4 w-4" />
          Clear filters
        </button>
      )}
    </div>
  );
}
