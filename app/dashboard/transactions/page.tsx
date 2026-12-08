
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MagnifyingGlassIcon,
  EyeIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  FunnelIcon,
  ArrowPathIcon,
  WalletIcon,
  BanknotesIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  XMarkIcon,
  ReceiptRefundIcon,
  CreditCardIcon,
} from "@heroicons/react/24/outline";

import {
  type Transaction,
} from "./mockTransactions";

import { TransactionDetailModal } from "./TransactionDetailModal";

type StatusFilter =
  | "ALL"
  | "COMPLETED"
  | "PENDING"
  | "FAILED"
  | "REFUNDED";

type TypeFilter = "ALL" | "SALE" | "REFUND" | "PAYOUT";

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

function formatDateTime(value: string | null): string {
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

function money(value: number, currency: string): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(value);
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

function TransactionIcon({
  type,
}: {
  type: Transaction["type"];
}) {
  const className = "h-5 w-5";

  switch (type) {
    case "SALE":
      return <ArrowDownLeftIcon className={className} />;
    case "REFUND":
      return <ReceiptRefundIcon className={className} />;
    case "PAYOUT":
      return <ArrowUpRightIcon className={className} />;
    case "FEE":
      return <CreditCardIcon className={className} />;
    default:
      return <BanknotesIcon className={className} />;
  }
}

function transactionIconStyle(type: Transaction["type"]): string {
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

function FilterButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
        active
          ? "border-neutral-950 bg-neutral-950 text-white shadow-sm"
          : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-950"
      }`}
    >
      {children}
    </button>
  );
}

function SummaryCard({
  label,
  value,
  description,
  icon,
  accent,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-neutral-300 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-500">
            {label}
          </p>
          <p className="mt-2 truncate text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
            accent || "bg-neutral-100 text-neutral-700"
          }`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-neutral-400">
        {description}
      </p>
    </div>
  );
}

function TransactionRow({
  transaction,
  onView,
}: {
  transaction: Transaction;
  onView: () => void;
}) {
  const isCredit = transaction.amount > 0;

  return (
    <tr className="group border-b border-neutral-100 transition-colors last:border-0 hover:bg-neutral-50/80">
      <td className="px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${transactionIconStyle(
              transaction.type
            )}`}
          >
            <TransactionIcon type={transaction.type} />
          </div>

          <div className="min-w-0">
            <p className="max-w-[260px] truncate text-sm font-semibold text-neutral-900">
              {transaction.description}
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              {typeLabel(transaction.type)}
              {transaction.customerName &&
                ` · ${transaction.customerName}`}
            </p>
          </div>
        </div>
      </td>

      <td className="hidden px-5 py-4 sm:table-cell">
        <span className="font-mono text-xs text-neutral-500">
          {transaction.reference}
        </span>
      </td>

      <td className="hidden px-5 py-4 md:table-cell">
        <span className="text-xs text-neutral-500">
          {formatDate(transaction.createdAt)}
        </span>
      </td>

      <td className="px-5 py-4 text-right">
        <span
          className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
            isCredit ? "text-neutral-900" : "text-red-600"
          }`}
        >
          {money(transaction.amount, transaction.currency)}
        </span>
      </td>

      <td className="hidden px-5 py-4 text-right lg:table-cell">
        <span
          className={`whitespace-nowrap text-sm font-bold tabular-nums ${
            transaction.netAmount >= 0
              ? "text-emerald-700"
              : "text-red-700"
          }`}
        >
          {money(transaction.netAmount, transaction.currency)}
        </span>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusBadge(
            transaction.status
          )}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusLabel(transaction.status)}
        </span>
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={onView}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-950"
        >
          <EyeIcon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">View</span>
        </button>
      </td>
    </tr>
  );
}

function MobileTransactionCard({
  transaction,
  onView,
}: {
  transaction: Transaction;
  onView: () => void;
}) {
  const isCredit = transaction.amount > 0;

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${transactionIconStyle(
              transaction.type
            )}`}
          >
            <TransactionIcon type={transaction.type} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-neutral-900">
              {transaction.description}
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              {typeLabel(transaction.type)}
            </p>
          </div>
        </div>

        <span
          className={`flex-shrink-0 text-sm font-bold tabular-nums ${
            isCredit ? "text-neutral-900" : "text-red-600"
          }`}
        >
          {money(transaction.amount, transaction.currency)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] text-neutral-500">
            {transaction.reference}
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            {formatDateTime(transaction.createdAt)}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusBadge(
            transaction.status
          )}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusLabel(transaction.status)}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
            Net amount
          </p>
          <p
            className={`mt-1 text-sm font-bold tabular-nums ${
              transaction.netAmount >= 0
                ? "text-emerald-700"
                : "text-red-700"
            }`}
          >
            {money(transaction.netAmount, transaction.currency)}
          </p>
        </div>

        <button
          type="button"
          onClick={onView}
          className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          <EyeIcon className="h-3.5 w-3.5" />
          View details
        </button>
      </div>
    </div>
  );
}

type FinanceRow = {
  id: number; orderNumber: string; status: string; currency: string;
  gross: number; commission: number; allocatedToSupplier: number;
  createdAt: string; paidAt: string | null; refundedAt: string | null;
};
type FinanceReport = {
  transactions: FinanceRow[];
  totalPages: number;
  totalElements: number;
  paid: { gross: number; commission: number; allocatedToSupplier: number; count: number };
  pending: { gross: number; commission: number; allocatedToSupplier: number; count: number };
};

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openModal = (transaction: Transaction) => {
    setSelected(transaction);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setTimeout(() => setSelected(null), 200);
  };

  const [page, setPage] = useState(0);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [currency, setCurrency] = useState("GBP");
  const dates = new URLSearchParams({ currency, page: String(page) });
  if (from) dates.set("from", from);
  if (to) dates.set("to", to);
  const requestKey = `/api/auth/transactions?${dates}`;
  const [loaded, setLoaded] = useState<{ key: string; report?: FinanceReport; error?: string }>();
  const report = loaded?.key === requestKey ? loaded.report : undefined;
  const error = loaded?.key === requestKey ? loaded.error : undefined;

  useEffect(() => {
    const abort = new AbortController();
    const token = localStorage.getItem("adminToken");
    const load = async () => {
      try {
        if (!token) throw new Error("Sign in to view financial records.");
        const response = await fetch(requestKey, { headers: { Authorization: `Bearer ${token}` }, signal: abort.signal });
        if (!response.ok) throw new Error(response.status === 401 || response.status === 403
          ? "You are not authorized to view these records." : "Could not load financial records.");
        const report: FinanceReport = await response.json();
        if (!abort.signal.aborted) setLoaded({ key: requestKey, report });
      } catch (error) {
        if (!abort.signal.aborted) setLoaded({ key: requestKey, error: error instanceof Error ? error.message : "Request failed." });
      }
    };
    void load();
    return () => abort.abort();
  }, [requestKey]);

  const transactions = useMemo<Transaction[]>(() => (report?.transactions ?? []).map(row => ({
    id: String(row.id), reference: row.orderNumber, orderId: row.orderNumber,
    description: "Marketplace order", type: "SALE", currency: row.currency,
    status: row.status === "REFUNDED" ? "REFUNDED" : row.status === "CANCELLED" ? "FAILED"
      : row.paidAt ? "COMPLETED" : "PENDING",
    amount: row.gross, fee: row.commission, netAmount: row.allocatedToSupplier,
    paymentMethod: "Unavailable", customerName: null, createdAt: row.createdAt,
    completedAt: row.refundedAt ?? row.paidAt,
  })), [report]);
  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim();

    return transactions.filter((transaction) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        transaction.status === statusFilter;

      const matchesType =
        typeFilter === "ALL" ||
        transaction.type === typeFilter;

      const matchesSearch =
        !query ||
        transaction.reference.toLowerCase().includes(query) ||
        transaction.description.toLowerCase().includes(query) ||
        (transaction.orderId || "").toLowerCase().includes(query) ||
        (transaction.customerName || "").toLowerCase().includes(query);

      return matchesStatus && matchesType && matchesSearch;
    });
  }, [search, statusFilter, typeFilter, transactions]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setTypeFilter("ALL");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "ALL" ||
    typeFilter !== "ALL";

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
            <WalletIcon className="h-4 w-4" />
            Finance
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Transactions
          </h1>

          <p className="mt-1.5 text-sm text-neutral-500">
            Marketplace order payments and commissions in the selected currency. Bank settlement and refund amounts are unavailable.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-medium text-neutral-600">
            {report?.totalElements ?? 0} recorded orders
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <label>Currency <select value={currency} onChange={event => { setCurrency(event.target.value); setPage(0); }}>
          {["GBP", "USD", "EUR"].map(value => <option key={value}>{value}</option>)}
        </select></label>
        <label>From <input type="date" value={from} onChange={event => { setFrom(event.target.value); setPage(0); }} /></label>
        <label>Before <input type="date" value={to} onChange={event => { setTo(event.target.value); setPage(0); }} /></label>
      </div>
      <p role="status">{error ?? (!report ? "Loading transactions?" : report.totalElements === 0 ? "No orders for this period." : "")}</p>
      {/* Summary */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-900">
            Financial overview
          </h2>
          <span className="text-[11px] text-neutral-400">
            Based on available transaction records
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Allocated revenue"
            value={report ? money(report.paid.allocatedToSupplier, currency) : "?"}
            description={`${report?.paid.count ?? 0} completed transactions`}
            icon={<BanknotesIcon className="h-5 w-5" />}
            accent="bg-emerald-50 text-emerald-700"
          />

          <SummaryCard
            label="Platform commission"
            value={report ? money(report.paid.commission, currency) : "?"}
            description="On paid orders in this period"
            icon={<ArrowTrendingUpIcon className="h-5 w-5" />}
            accent="bg-neutral-100 text-neutral-700"
          />

          <SummaryCard
            label="Pending payments"
            value={report ? money(report.pending.gross, currency) : "?"}
            description="Awaiting transaction completion"
            icon={<ClockIcon className="h-5 w-5" />}
            accent="bg-amber-50 text-amber-700"
          />

          <SummaryCard
            label="Refunded"
            value="Unavailable"
            description="Refund statuses appear in order history"
            icon={<ReceiptRefundIcon className="h-5 w-5" />}
            accent="bg-orange-50 text-orange-700"
          />
        </div>
      </section>

      {/* Transactions section */}
      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {/* Section heading */}
        <div className="border-b border-neutral-200 px-4 py-5 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-neutral-950">
                Transaction history
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Review and inspect individual financial records.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 text-xs text-neutral-500">
              <FunnelIcon className="h-4 w-4" />
              {filtered.length} of {transactions.length} transactions
            </div>
          </div>

          {/* Search */}
          <div className="relative mt-5">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />

            <input
              type="text"
              placeholder="Search reference, order, customer or description..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-10 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900"
                aria-label="Clear search"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Status filters */}
          <div className="mt-5 space-y-3">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Payment status
              </p>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {(
                  [
                    "ALL",
                    "COMPLETED",
                    "PENDING",
                    "FAILED",
                    "REFUNDED",
                  ] as const
                ).map((status) => (
                  <FilterButton
                    key={status}
                    active={statusFilter === status}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status === "ALL"
                      ? "All statuses"
                      : statusLabel(
                          status as Transaction["status"]
                        )}
                  </FilterButton>
                ))}
              </div>
            </div>

            {/* Type filters */}
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Transaction type
              </p>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {(
                  ["ALL", "SALE", "REFUND", "PAYOUT"] as const
                ).map((type) => (
                  <FilterButton
                    key={type}
                    active={typeFilter === type}
                    onClick={() => setTypeFilter(type)}
                  >
                    {type === "ALL" ? "All types" : typeLabel(type)}
                  </FilterButton>
                ))}
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-3">
              <p className="text-xs text-neutral-500">
                Filters are currently applied.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 transition hover:text-neutral-950"
              >
                <ArrowPathIcon className="h-3.5 w-3.5" />
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100">
              <FunnelIcon className="h-6 w-6 text-neutral-400" />
            </div>

            <h3 className="mt-4 text-base font-semibold text-neutral-900">
              No transactions found
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">
              No transactions match your current search or filters. Try
              changing your search criteria.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
            >
              <ArrowPathIcon className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          </div>
        )}

        {/* Mobile transaction cards */}
        {filtered.length > 0 && (
          <>
            <div className="space-y-3 bg-neutral-50/60 p-3 md:hidden">
              {filtered.map((transaction) => (
                <MobileTransactionCard
                  key={transaction.id}
                  transaction={transaction}
                  onView={() => openModal(transaction)}
                />
              ))}
            </div>

            {/* Desktop transaction table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px]">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-left text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    <th className="px-5 py-4">Transaction</th>
                    <th className="hidden px-5 py-4 sm:table-cell">
                      Reference
                    </th>
                    <th className="hidden px-5 py-4 md:table-cell">
                      Date
                    </th>
                    <th className="px-5 py-4 text-right">Amount</th>
                    <th className="hidden px-5 py-4 text-right lg:table-cell">
                      Net amount
                    </th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((transaction) => (
                    <TransactionRow
                      key={transaction.id}
                      transaction={transaction}
                      onView={() => openModal(transaction)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-neutral-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs text-neutral-500">
              Showing{" "}
              <span className="font-semibold text-neutral-900">
                {filtered.length}
              </span>{" "}
              {filtered.length === 1 ? "transaction" : "transactions"}
            </p>

            <p className="text-xs text-neutral-400">
              Select a transaction to view its full details.
            </p>
          </div>
        )}
      </section>

          <div className="flex items-center justify-end gap-3 text-sm">
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page + 1} of {Math.max(1, report?.totalPages ?? 1)}</span>
            <button type="button" disabled={page + 1 >= (report?.totalPages ?? 0)} onClick={() => setPage(page + 1)}>Next</button>
          </div>
      {/* Transaction details */}
      <TransactionDetailModal
        transaction={selected}
        isOpen={modalOpen}
        onClose={closeModal}
      />
    </div>
  );
}
