
"use client";

import { useEffect, useState } from "react";
import {
  X,
  Package,
  Phone,
  MapPin,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
  Loader2,
  CalendarDays,
  Hash,
  CreditCard,
  Wallet,
  ArrowUpRight,
  ShoppingBag,
  UserRound,
  Copy,
  Check,
  Receipt,
} from "lucide-react";
import type { Order } from "./page";

interface Props {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onFulfil?: (orderNumber: string, trackingNumber: string) => Promise<void>;
}

function formatDate(value: string | null): string {
  if (!value) return "—";

  try {
    return new Date(value).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

function money(value: number): string {
  return `£${Number(value || 0).toFixed(2)}`;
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
    default:
      return "Unknown";
  }
}

function statusStyles(status: Order["status"]): string {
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
    default:
      return "bg-neutral-100 text-neutral-600 border-neutral-200";
  }
}

function StatusIcon({ status }: { status: Order["status"] }) {
  const className = "w-3.5 h-3.5";

  switch (status) {
    case "DELIVERED":
      return <CheckCircle className={className} />;
    case "SHIPPED":
      return <Truck className={className} />;
    case "PROCESSING":
      return <Clock className={className} />;
    case "PENDING":
      return <Clock className={className} />;
    case "CANCELLED":
      return <XCircle className={className} />;
    default:
      return <Package className={className} />;
  }
}

function Section({
  title,
  icon,
  children,
  action,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-neutral-400">{icon}</span>
          <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function DetailRow({
  label,
  value,
  bold,
  muted,
}: {
  label: string;
  value: string;
  bold?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-neutral-500">{label}</span>
      <span
        className={`text-sm text-right tabular-nums ${
          bold
            ? "font-bold text-neutral-950"
            : muted
              ? "text-neutral-500"
              : "font-medium text-neutral-800"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function InfoCard({
  icon,
  label,
  value,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="flex items-center gap-2 text-neutral-400 mb-2">
        {icon}
        <span className="text-[11px] font-semibold uppercase tracking-wider">
          {label}
        </span>
      </div>
      {value && (
        <p className="text-sm font-semibold text-neutral-900 break-words">
          {value}
        </p>
      )}
      {children}
    </div>
  );
}

export function OrderDetailDrawer(props: Props) {
  return <OrderDetailDrawerContent key={props.order?.reference} {...props} />;
}

function OrderDetailDrawerContent({
  order,
  isOpen,
  onClose,
  onFulfil,
}: Props) {
  const [tracking, setTracking] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen || !order) return null;

  const canFulfil =
    order.status === "PROCESSING" && typeof onFulfil === "function";

  const commission = order.totalCommission ?? 0;
  const supplierPayout = order.totalSupplierPayout ?? 0;

  const commissionPercentage =
    order.total > 0 ? ((commission / order.total) * 100).toFixed(1) : "0.0";

  const handleFulfil = async () => {
    if (!onFulfil || submitting) return;

    setSubmitting(true);

    try {
      await onFulfil(order.reference, tracking.trim());
      setTracking("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReference = async () => {
    try {
      await navigator.clipboard.writeText(order.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const fullAddress = [
    order.shippingAddress.line1,
    order.shippingAddress.line2,
    order.shippingAddress.city,
    order.shippingAddress.state,
    order.shippingAddress.postalCode,
    order.shippingAddress.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close order details"
        onClick={onClose}
        disabled={submitting}
        className="absolute inset-0 bg-neutral-950/45 backdrop-blur-[3px] transition-opacity"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-drawer-title"
        className="absolute right-0 top-0 flex h-full w-full flex-col overflow-hidden border-l border-neutral-200 bg-neutral-50 shadow-2xl sm:max-w-xl lg:max-w-2xl"
      >
        {/* Header */}
        <div className="relative flex-shrink-0 border-b border-neutral-200 bg-white">
          <div className="flex items-start justify-between gap-4 px-5 py-5 sm:px-7">
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-white">
                  <Package className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
                  Order details
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="order-drawer-title"
                  className="text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl"
                >
                  {order.reference}
                </h2>

                <button
                  type="button"
                  onClick={handleCopyReference}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-400 transition hover:border-neutral-400 hover:text-neutral-900"
                  title="Copy order reference"
                  aria-label="Copy order reference"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles(
                    order.status
                  )}`}
                >
                  <StatusIcon status={order.status} />
                  {statusLabel(order.status)}
                </span>

                <span className="text-xs text-neutral-400">
                  Placed {formatDate(order.createdAt)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 disabled:opacity-50"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">
          <div className="space-y-7">
            {/* Order overview */}
            <div className="grid grid-cols-2 gap-3">
              <InfoCard
                icon={<ShoppingBag className="h-4 w-4" />}
                label="Order total"
                value={money(order.total)}
              />

              <InfoCard
                icon={<Package className="h-4 w-4" />}
                label="Items"
                value={`${order.items.length} ${
                  order.items.length === 1 ? "product" : "products"
                }`}
              />
            </div>

            {/* Customer */}
            <Section
              title="Customer information"
              icon={<UserRound className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <p className="text-base font-semibold text-neutral-950">
                  {order.customer.name || "—"}
                </p>

                {order.customer.phone ? (
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="mt-3 inline-flex items-center gap-2 text-sm text-neutral-600 transition hover:text-neutral-950"
                  >
                    <Phone className="h-4 w-4 text-neutral-400" />
                    {order.customer.phone}
                    <ArrowUpRight className="h-3 w-3 text-neutral-400" />
                  </a>
                ) : (
                  <p className="mt-3 text-sm text-neutral-400">
                    No phone number provided
                  </p>
                )}
              </div>
            </Section>

            {/* Delivery */}
            <Section
              title="Delivery address"
              icon={<MapPin className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500">
                    <MapPin className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-neutral-900">
                      Shipping destination
                    </p>
                    <p className="mt-1 text-sm leading-6 text-neutral-600">
                      {fullAddress || "No delivery address provided"}
                    </p>
                  </div>
                </div>
              </div>
            </Section>

            {/* Products */}
            <Section
              title="Ordered products"
              icon={<Package className="h-4 w-4" />}
              action={
                <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold text-neutral-500">
                  {order.items.length} items
                </span>
              }
            >
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                {order.items.length > 0 ? (
                  <div className="divide-y divide-neutral-100">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-4 sm:gap-4"
                      >
                        <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.productName}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Package className="h-5 w-5 text-neutral-300" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-neutral-900">
                            {item.productName}
                          </p>

                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            {item.sku && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400">
                                <Hash className="h-3 w-3" />
                                {item.sku}
                              </span>
                            )}

                            <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-500">
                              Qty: {item.quantity}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-neutral-400">
                            {money(item.unitPrice)} per item
                          </p>
                        </div>

                        <div className="flex-shrink-0 text-right">
                          <p className="text-sm font-bold tabular-nums text-neutral-950">
                            {money(item.subtotal)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <Package className="mx-auto h-7 w-7 text-neutral-300" />
                    <p className="mt-2 text-sm font-medium text-neutral-700">
                      Product details unavailable
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      Detailed items have not been loaded for this order.
                    </p>
                  </div>
                )}
              </div>
            </Section>

            {/* Fulfilment details */}
            {order.fulfilledAt && (
              <Section
                title="Shipment information"
                icon={<Truck className="h-4 w-4" />}
              >
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                      <Truck className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-blue-950">
                        Order dispatched
                      </p>
                      <p className="mt-1 text-xs text-blue-800">
                        {formatDate(order.fulfilledAt)}
                      </p>

                      {order.trackingNumber && (
                        <div className="mt-3 rounded-lg border border-blue-200 bg-white/70 p-3">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                            Tracking number
                          </p>
                          <p className="mt-1 break-all font-mono text-sm font-semibold text-blue-950">
                            {order.trackingNumber}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Section>
            )}

            {/* Customer notes */}
            {order.notes && (
              <Section
                title="Order notes"
                icon={<FileText className="h-4 w-4" />}
              >
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-amber-950">
                    {order.notes}
                  </p>
                </div>
              </Section>
            )}

            {/* Payment summary */}
            <Section
              title="Payment summary"
              icon={<Receipt className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="space-y-3">
                  <DetailRow
                    label="Products subtotal"
                    value={money(order.subtotal)}
                  />
                  <DetailRow
                    label="Shipping fee"
                    value={money(order.shippingFee)}
                  />

                  {order.taxAmount > 0 && (
                    <DetailRow
                      label="Tax"
                      value={money(order.taxAmount)}
                    />
                  )}

                  <div className="border-t border-dashed border-neutral-200 pt-3">
                    <DetailRow
                      label="Total paid by salon"
                      value={money(order.total)}
                      bold
                    />
                  </div>
                </div>
              </div>
            </Section>

            {/* Supplier payout */}
            {commission > 0 && (
              <Section
                title="Your earnings"
                icon={<Wallet className="h-4 w-4" />}
              >
                <div className="overflow-hidden rounded-xl border border-emerald-200 bg-white">
                  <div className="border-b border-emerald-100 bg-emerald-50/70 p-4">
                    <p className="text-xs font-medium text-emerald-700">
                      Your estimated payout
                    </p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-800 tabular-nums">
                      {money(supplierPayout)}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700/80">
                      After platform commission
                    </p>
                  </div>

                  <div className="space-y-3 p-4">
                    <DetailRow
                      label="Order total"
                      value={money(order.total)}
                    />

                    <DetailRow
                      label={`Platform commission (${commissionPercentage}%)`}
                      value={`−${money(commission)}`}
                      muted
                    />

                    <div className="border-t border-emerald-100 pt-3">
                      <DetailRow
                        label="Your payout"
                        value={money(supplierPayout)}
                        bold
                      />
                    </div>
                  </div>
                </div>

                {/* Per-product commission breakdown */}
                {order.items.some(
                  (item) => (item.commissionAmount ?? 0) > 0
                ) && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-white">
                    <div className="border-b border-neutral-100 bg-neutral-50 px-4 py-3">
                      <p className="text-xs font-semibold text-neutral-700">
                        Product earnings breakdown
                      </p>
                    </div>

                    <div className="divide-y divide-neutral-100">
                      {order.items.map((item) => {
                        const commissionRate =
                          (item.baseCommissionRate ?? 0) +
                          (item.categoryCommissionRate ?? 0);

                        return (
                          <div key={item.id} className="space-y-2 p-4">
                            <div className="flex items-start justify-between gap-3">
                              <p className="min-w-0 truncate text-sm font-medium text-neutral-900">
                                {item.productName}
                              </p>
                              <p className="flex-shrink-0 text-sm font-semibold text-neutral-900 tabular-nums">
                                {money(item.subtotal)}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs text-neutral-500">
                                Commission
                                {commissionRate > 0 &&
                                  ` (${(commissionRate * 100).toFixed(1)}%)`}
                              </span>
                              <span className="text-xs text-neutral-500 tabular-nums">
                                −{money(item.commissionAmount ?? 0)}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs font-medium text-emerald-700">
                                Your earnings
                              </span>
                              <span className="text-sm font-bold text-emerald-700 tabular-nums">
                                {money(item.supplierPayout ?? 0)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Section>
            )}

            {/* Timeline */}
            <Section
              title="Order timeline"
              icon={<CalendarDays className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="relative space-y-5 pl-1">
                  <div className="absolute bottom-2 left-[11px] top-2 w-px bg-neutral-200" />

                  <div className="relative flex items-start gap-3">
                    <div className="z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white">
                      <ShoppingBag className="h-3 w-3 text-neutral-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900">
                        Order placed
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  {order.fulfilledAt && (
                    <div className="relative flex items-start gap-3">
                      <div className="z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50">
                        <Truck className="h-3 w-3 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-neutral-900">
                          Order shipped
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {formatDate(order.fulfilledAt)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="relative flex items-start gap-3">
                    <div className="z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white">
                      <Clock className="h-3 w-3 text-neutral-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900">
                        Last updated
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {formatDate(order.updatedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Section>
          </div>
        </div>

        {/* Fulfilment footer */}
        {canFulfil && (
          <div className="flex-shrink-0 border-t border-neutral-200 bg-white px-5 py-4 sm:px-7">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  Ready to dispatch?
                </p>
                <p className="text-xs text-neutral-500">
                  Add a tracking number if available.
                </p>
              </div>
            </div>

            <label
              htmlFor="order-tracking-number"
              className="mb-1.5 block text-xs font-semibold text-neutral-600"
            >
              Tracking number <span className="font-normal text-neutral-400">(optional)</span>
            </label>

            <input
              id="order-tracking-number"
              type="text"
              value={tracking}
              onChange={(event) => setTracking(event.target.value)}
              placeholder="e.g. AB123456789GB"
              disabled={submitting}
              className="mb-3 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10 disabled:opacity-50"
            />

            <button
              type="button"
              onClick={handleFulfil}
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Marking as shipped...
                </>
              ) : (
                <>
                  <Truck className="h-4 w-4" />
                  Mark as shipped
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
