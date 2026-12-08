
"use client";

import { useEffect } from "react";
import {
  X,
  Receipt,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CheckCircle,
  XCircle,
  RotateCcw,
  CreditCard,
  Hash,
  User,
  CalendarDays,
  Wallet,
  FileText,
  Copy,
  Check,
  ArrowUpRight as ExternalLink,
} from "lucide-react";
import { useState } from "react";
import type { Transaction } from "./mockTransactions";

interface Props {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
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

function money(value: number, currency = "GBP"): string {
  const sign = value < 0 ? "-" : "";
  const symbol =
    currency === "GBP"
      ? "£"
      : currency === "USD"
        ? "$"
        : currency === "EUR"
          ? "€"
          : `${currency} `;

  return `${sign}${symbol}${Math.abs(value).toFixed(2)}`;
}

function statusBadge(status: Transaction["status"]): string {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "FAILED":
      return "bg-red-50 text-red-700 border-red-200";
    case "REFUNDED":
      return "bg-orange-50 text-orange-700 border-orange-200";
    default:
      return "bg-neutral-100 text-neutral-600 border-neutral-200";
  }
}

function statusLabel(status: Transaction["status"]): string {
  switch (status) {
    case "COMPLETED":
      return "Completed";
    case "PENDING":
      return "Pending";
    case "FAILED":
      return "Failed";
    case "REFUNDED":
      return "Refunded";
    default:
      return status;
  }
}

function StatusIcon({ status }: { status: Transaction["status"] }) {
  const className = "h-3.5 w-3.5";

  switch (status) {
    case "COMPLETED":
      return <CheckCircle className={className} />;
    case "PENDING":
      return <Clock className={className} />;
    case "FAILED":
      return <XCircle className={className} />;
    case "REFUNDED":
      return <RotateCcw className={className} />;
    default:
      return <Receipt className={className} />;
  }
}

function typeLabel(type: Transaction["type"]): string {
  switch (type) {
    case "SALE":
      return "Sale";
    case "REFUND":
      return "Refund";
    case "PAYOUT":
      return "Payout";
    case "FEE":
      return "Fee";
    default:
      return type;
  }
}

function TypeIcon({ type }: { type: Transaction["type"] }) {
  const className = "h-5 w-5";

  switch (type) {
    case "SALE":
      return <ArrowDownLeft className={className} />;
    case "REFUND":
      return <RotateCcw className={className} />;
    case "PAYOUT":
      return <ArrowUpRight className={className} />;
    case "FEE":
      return <CreditCard className={className} />;
    default:
      return <Receipt className={className} />;
  }
}

function typeIconStyle(type: Transaction["type"]): string {
  switch (type) {
    case "SALE":
      return "bg-emerald-50 text-emerald-700";
    case "REFUND":
      return "bg-orange-50 text-orange-700";
    case "PAYOUT":
      return "bg-blue-50 text-blue-700";
    case "FEE":
      return "bg-neutral-100 text-neutral-600";
    default:
      return "bg-neutral-100 text-neutral-600";
  }
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-neutral-400">{icon}</span>
        <h3 className="text-sm font-semibold text-neutral-900">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

function DetailRow({
  icon,
  label,
  value,
  mono,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2 text-neutral-500">
        {icon && (
          <span className="flex-shrink-0 text-neutral-400">
            {icon}
          </span>
        )}
        <span className="text-xs">{label}</span>
      </div>

      <span
        className={`max-w-[60%] break-words text-right text-sm text-neutral-900 ${
          mono ? "font-mono text-xs" : "font-medium"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function TransactionDetailModal(props: Props) {
  return <TransactionDetailModalContent key={props.transaction?.id} {...props} />;
}

function TransactionDetailModalContent({
  transaction,
  isOpen,
  onClose,
}: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !transaction) return null;

  const isCredit = transaction.amount > 0;
  const isPositiveNet = transaction.netAmount >= 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transaction.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close transaction details"
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/45 backdrop-blur-[3px] transition-opacity"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-drawer-title"
        className="absolute right-0 top-0 flex h-full w-full flex-col overflow-hidden border-l border-neutral-200 bg-neutral-50 shadow-2xl sm:max-w-xl"
      >
        {/* Header */}
        <div className="flex-shrink-0 border-b border-neutral-200 bg-white px-5 py-5 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <div
                className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${typeIconStyle(
                  transaction.type
                )}`}
              >
                <TypeIcon type={transaction.type} />
              </div>

              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
                    Transaction details
                  </span>
                </div>

                <h2
                  id="transaction-drawer-title"
                  className="text-xl font-bold tracking-tight text-neutral-950"
                >
                  {typeLabel(transaction.type)}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusBadge(
                      transaction.status
                    )}`}
                  >
                    <StatusIcon status={transaction.status} />
                    {statusLabel(transaction.status)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Reference */}
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Transaction reference
              </p>
              <p className="mt-1 truncate font-mono text-xs font-medium text-neutral-800">
                {transaction.reference}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 transition hover:border-neutral-400 hover:text-neutral-950"
              title="Copy reference"
              aria-label="Copy transaction reference"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">
          <div className="space-y-7">
            {/* Amount overview */}
            <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="p-5 text-center sm:p-6">
                <p className="text-xs font-medium text-neutral-500">
                  Net transaction amount
                </p>

                <p
                  className={`mt-2 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                    isPositiveNet
                      ? "text-emerald-700"
                      : "text-red-600"
                  }`}
                >
                  {money(transaction.netAmount, transaction.currency)}
                </p>

                <p className="mt-2 text-xs text-neutral-400">
                  {isCredit ? "Incoming transaction" : "Outgoing transaction"}
                </p>
              </div>

              <div className="grid grid-cols-2 border-t border-neutral-100 bg-neutral-50">
                <div className="border-r border-neutral-200 p-4 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    Gross amount
                  </p>
                  <p className="mt-1.5 text-base font-bold text-neutral-900 tabular-nums">
                    {money(transaction.amount, transaction.currency)}
                  </p>
                </div>

                <div className="p-4 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    Transaction fee
                  </p>
                  <p className="mt-1.5 text-base font-bold text-neutral-900 tabular-nums">
                    {money(transaction.fee, transaction.currency)}
                  </p>
                </div>
              </div>
            </section>

            {/* Transaction information */}
            <Section
              title="Transaction information"
              icon={<Receipt className="h-4 w-4" />}
            >
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white divide-y divide-neutral-100">
                <DetailRow
                  icon={<Hash className="h-3.5 w-3.5" />}
                  label="Reference"
                  value={transaction.reference}
                  mono
                />

                <DetailRow
                  icon={<CreditCard className="h-3.5 w-3.5" />}
                  label="Transaction type"
                  value={typeLabel(transaction.type)}
                />

                <DetailRow
                  icon={<Wallet className="h-3.5 w-3.5" />}
                  label="Currency"
                  value={transaction.currency}
                />

                <DetailRow
                  icon={<CheckCircle className="h-3.5 w-3.5" />}
                  label="Payment status"
                  value={statusLabel(transaction.status)}
                />
              </div>
            </Section>

            {/* Customer */}
            <Section
              title="Customer information"
              icon={<User className="h-4 w-4" />}
            >
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white divide-y divide-neutral-100">
                <DetailRow
                  icon={<User className="h-3.5 w-3.5" />}
                  label="Customer"
                  value={transaction.customerName || "—"}
                />

                <DetailRow
                  icon={<Hash className="h-3.5 w-3.5" />}
                  label="Order reference"
                  value={transaction.orderId || "—"}
                  mono
                />

                <DetailRow
                  icon={<CreditCard className="h-3.5 w-3.5" />}
                  label="Payment method"
                  value={transaction.paymentMethod || "—"}
                />
              </div>
            </Section>

            {/* Financial breakdown */}
            <Section
              title="Financial breakdown"
              icon={<Wallet className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-neutral-500">
                      Gross amount
                    </span>
                    <span className="text-sm font-semibold text-neutral-900 tabular-nums">
                      {money(transaction.amount, transaction.currency)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-neutral-500">
                      Processing fee
                    </span>
                    <span className="text-sm font-medium text-neutral-700 tabular-nums">
                      {money(transaction.fee, transaction.currency)}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-neutral-200 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-neutral-900">
                        Net amount
                      </span>
                      <span
                        className={`text-lg font-bold tabular-nums ${
                          isPositiveNet
                            ? "text-emerald-700"
                            : "text-red-600"
                        }`}
                      >
                        {money(transaction.netAmount, transaction.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Section>

            {/* Timeline */}
            <Section
              title="Transaction timeline"
              icon={<CalendarDays className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="relative space-y-5 pl-1">
                  <div className="absolute bottom-2 left-[11px] top-2 w-px bg-neutral-200" />

                  <div className="relative flex items-start gap-3">
                    <div className="z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white">
                      <Receipt className="h-3 w-3 text-neutral-500" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900">
                        Transaction created
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {formatDate(transaction.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="relative flex items-start gap-3">
                    <div
                      className={`z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border ${
                        transaction.completedAt
                          ? "border-emerald-200 bg-emerald-50"
                          : "border-neutral-200 bg-white"
                      }`}
                    >
                      {transaction.completedAt ? (
                        <CheckCircle className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Clock className="h-3 w-3 text-neutral-400" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900">
                        {transaction.completedAt
                          ? "Transaction completed"
                          : "Awaiting completion"}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {formatDate(transaction.completedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Section>

            {/* Description */}
            <Section
              title="Description"
              icon={<FileText className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <p className="text-sm leading-6 text-neutral-700">
                  {transaction.description}
                </p>
              </div>
            </Section>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-neutral-200 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Transaction reference
            </p>
            <p className="mt-1 truncate font-mono text-xs text-neutral-600">
              {transaction.reference}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex-shrink-0 rounded-xl bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Close details
          </button>
        </div>
      </aside>
    </div>
  );
}
