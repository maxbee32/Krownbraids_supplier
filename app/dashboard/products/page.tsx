
// app/dashboard/products/page.tsx
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  PhotoIcon,
  TruckIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CubeIcon,
  ArchiveBoxIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
  FunnelIcon,
  BanknotesIcon,
  TagIcon,
  ArrowUpRightIcon,
  Squares2X2Icon,
  ChevronDownIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/outline";
import { ProductFormModal } from "./ProductFormModal";

export interface Product {
  id: string;
  name: string;
  description: string | null;
  sku: string | null;
  category: string | null;
  price: number;
  compareAtPrice: number | null;
  stockQuantity: number;
  lowStockThreshold: number | null;
  estimatedDeliveryDays: number | null;
  imageUrl: string | null;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
  baseCommissionRate: number | null;
  categoryCommissionType: string | null;
  categoryCommissionRate: number | null;
}

interface PlanUsage {
  name: string | null;
  maxProducts: number | null;
  usedProducts: number;
  canAddMore: boolean;
}

type StockFilter = "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

function imageSrc(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("blob:")) return url;

  const suppliersIdx = url.indexOf("/images/suppliers/");

  if (suppliersIdx !== -1) {
    return `/api/uploads/${url.substring(
      suppliersIdx + "/images/suppliers/".length
    )}`;
  }

  const uploadsProductsIdx = url.indexOf("/uploads/products/");

  if (uploadsProductsIdx !== -1) {
    return `/api/uploads/${url.substring(
      uploadsProductsIdx + "/uploads/products/".length
    )}`;
  }

  if (url.startsWith("/") && !url.startsWith("//")) {
    return `/api/uploads${url}`;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return url;
}

function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "—";

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(Number(value));
}

function getStockStatus(product: Product) {
  if (product.stockQuantity <= 0) return "OUT_OF_STOCK";

  const threshold = product.lowStockThreshold ?? 5;

  if (product.stockQuantity <= threshold) return "LOW_STOCK";

  return "IN_STOCK";
}

function stockLabel(product: Product): string {
  const status = getStockStatus(product);

  if (status === "OUT_OF_STOCK") return "Out of stock";

  if (status === "LOW_STOCK") {
    return `Low stock · ${product.stockQuantity}`;
  }

  return `${product.stockQuantity} in stock`;
}

function deliveryLabel(product: Product): string | null {
  const days = product.estimatedDeliveryDays;

  if (days == null) return null;
  if (days <= 0) return "Same-day dispatch";
  if (days === 1) return "Next-day dispatch";

  return `${days} days dispatch`;
}

function computeProductNet(product: Product) {
  const gross = Number(product.price) || 0;
  const baseRate = Number(product.baseCommissionRate ?? 0);
  const categoryRate = Number(product.categoryCommissionRate ?? 0);

  const baseCommission = +(gross * baseRate).toFixed(2);
  const categoryCommission = +(gross * categoryRate).toFixed(2);
  const totalCommission = +(
    baseCommission + categoryCommission
  ).toFixed(2);

  const net = +(gross - totalCommission).toFixed(2);

  return {
    gross,
    baseCommission,
    categoryCommission,
    totalCommission,
    net,
    isWig: product.categoryCommissionType === "WIG_SALE",
  };
}

function isActive(product: Product) {
  return product.status?.toUpperCase() === "ACTIVE";
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [planUsage, setPlanUsage] = useState<PlanUsage | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showAlert = useCallback(
    (type: "success" | "error", message: string) => {
      setAlert({ type, message });

      window.setTimeout(() => {
        setAlert((current) =>
          current?.message === message ? null : current
        );
      }, 4000);
    },
    []
  );

  const load = useCallback(async () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      setError("Not authenticated. Please sign in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/auth/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const text = await res.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned non-JSON (${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load products");
      }

      setProducts(data.data || []);
      setPlanUsage(data.plan ?? null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load products"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const pending = window.setTimeout(load, 0);
    return () => window.clearTimeout(pending);
  }, [load]);

  const handleDelete = async (id: string) => {
    const token = localStorage.getItem("adminToken");

    if (!token) return;

    setDeletingId(id);

    try {
      const res = await fetch(`/api/auth/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setProducts((prev) => prev.filter((p) => p.id !== id));

        if (planUsage) {
          const used = Math.max(0, planUsage.usedProducts - 1);

          setPlanUsage({
            ...planUsage,
            usedProducts: used,
            canAddMore:
              planUsage.maxProducts == null ||
              planUsage.maxProducts === 0 ||
              used < planUsage.maxProducts,
          });
        }

        showAlert("success", "Product deleted successfully.");
      } else {
        showAlert("error", data.message || "Failed to delete product.");
      }
    } catch {
      showAlert("error", "Something went wrong while deleting the product.");
    } finally {
      setDeletingId(null);
      setConfirmingId(null);
    }
  };

  const canCreate = planUsage?.canAddMore ?? true;

  const openCreate = () => {
    if (!canCreate) {
      showAlert(
        "error",
        "You've reached your plan's product limit. Upgrade your plan to add more products."
      );
      return;
    }

    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setConfirmingId(null);
    setModalOpen(true);
  };

  const handleSaved = (saved: Product, isNew: boolean) => {
    setProducts((prev) =>
      isNew
        ? [saved, ...prev]
        : prev.map((p) => (p.id === saved.id ? saved : p))
    );

    if (isNew && planUsage) {
      const used = planUsage.usedProducts + 1;

      setPlanUsage({
        ...planUsage,
        usedProducts: used,
        canAddMore:
          planUsage.maxProducts == null ||
          planUsage.maxProducts === 0 ||
          used < planUsage.maxProducts,
      });
    }

    setModalOpen(false);
    setEditing(null);

    showAlert(
      "success",
      isNew
        ? "Product created successfully."
        : "Product updated successfully."
    );
  };

  const stats = useMemo(() => {
    const active = products.filter(isActive).length;

    const lowStock = products.filter(
      (p) => getStockStatus(p) === "LOW_STOCK"
    ).length;

    const outOfStock = products.filter(
      (p) => getStockStatus(p) === "OUT_OF_STOCK"
    ).length;

    return {
      total: products.length,
      active,
      lowStock,
      outOfStock,
    };
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        (product.sku || "").toLowerCase().includes(query) ||
        (product.category || "").toLowerCase().includes(query);

      const stock = getStockStatus(product);

      const matchesStock =
        stockFilter === "ALL" || stock === stockFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        product.status?.toUpperCase() === statusFilter;

      return matchesSearch && matchesStock && matchesStatus;
    });
  }, [products, search, stockFilter, statusFilter]);

  const showUsageBanner =
    planUsage != null &&
    planUsage.maxProducts != null &&
    planUsage.maxProducts > 0;

  const usagePercentage =
    showUsageBanner && planUsage
      ? Math.min(
          100,
          (planUsage.usedProducts / planUsage.maxProducts!) * 100
        )
      : 0;

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-neutral-50 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-7xl animate-pulse space-y-8">
          <div className="h-9 w-56 rounded-lg bg-neutral-200" />
          <div className="h-5 w-80 max-w-full rounded-lg bg-neutral-200" />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 rounded-2xl bg-neutral-200"
              />
            ))}
          </div>

          <div className="h-16 rounded-2xl bg-neutral-200" />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 rounded-2xl bg-neutral-200"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Page header */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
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
              Products
            </h1>

            <p className="mt-2 text-sm text-neutral-500 sm:text-base">
              Manage your catalogue, pricing and inventory in one place.
            </p>
          </div>

          <button
            onClick={openCreate}
            disabled={!canCreate}
            title={
              !canCreate
                ? "You've reached your plan's product limit"
                : undefined
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <PlusIcon className="h-5 w-5" />
            Add product
          </button>
        </section>

        {/* Notifications */}
        {alert && (
          <div
            role="status"
            className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${
              alert.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {alert.type === "success" ? (
              <CheckCircleIcon className="h-5 w-5 shrink-0" />
            ) : (
              <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
            )}

            <span className="flex-1">{alert.message}</span>

            <button
              onClick={() => setAlert(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

              <div>
                <p className="font-semibold text-red-900">
                  Unable to load products
                </p>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>

            <button
              onClick={load}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              <ArrowPathIcon className="h-4 w-4" />
              Try again
            </button>
          </div>
        )}

        {!error && (
          <>
            {/* Statistics */}
            <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              <StatCard
                label="Total products"
                value={stats.total}
                icon={CubeIcon}
                description="In your catalogue"
                iconStyle="bg-neutral-100 text-neutral-800"
              />

              <StatCard
                label="Active products"
                value={stats.active}
                icon={ShoppingBagIcon}
                description="Available in your store"
                iconStyle="bg-emerald-50 text-emerald-700"
              />

              <StatCard
                label="Low stock"
                value={stats.lowStock}
                icon={ExclamationCircleIcon}
                description="Running low"
                iconStyle="bg-amber-50 text-amber-700"
              />

              <StatCard
                label="Out of stock"
                value={stats.outOfStock}
                icon={ArchiveBoxIcon}
                description="Need restocking"
                iconStyle="bg-red-50 text-red-700"
              />
            </section>

            {/* Plan usage */}
            {showUsageBanner && planUsage && (
              <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                      <TagIcon className="h-5 w-5 text-neutral-700" />
                    </div>

                    <div>
                      <p className="font-semibold text-neutral-900">
                        Product plan usage
                      </p>

                      <p className="mt-1 text-sm text-neutral-500">
                        {planUsage.usedProducts} of {planUsage.maxProducts}{" "}
                        products used
                        {planUsage.name && (
                          <span> · {planUsage.name} plan</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-neutral-900">
                    {Math.round(usagePercentage)}% used
                  </p>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      usagePercentage >= 100
                        ? "bg-amber-500"
                        : "bg-neutral-900"
                    }`}
                    style={{ width: `${usagePercentage}%` }}
                  />
                </div>

                {!planUsage.canAddMore && (
                  <div className="mt-4 flex flex-col gap-3 rounded-xl bg-amber-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-amber-800">
                      You&apos;ve reached your product limit. Upgrade your plan
                      to add more products.
                    </p>

                    <a
                      href="/dashboard/subscription"
                      className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-amber-900 hover:underline"
                    >
                      View plans
                      <ArrowUpRightIcon className="h-4 w-4" />
                    </a>
                  </div>
                )}
              </section>
            )}

            {/* Catalogue toolbar */}
            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">
                    Your catalogue
                  </h2>

                  <p className="mt-1 text-sm text-neutral-500">
                    {filtered.length}{" "}
                    {filtered.length === 1 ? "product" : "products"} displayed
                  </p>
                </div>

                <button
                  onClick={load}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
                >
                  <ArrowPathIcon className="h-4 w-4" />
                  Refresh
                </button>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm sm:p-4 lg:flex-row">
                <div className="relative min-w-0 flex-1">
                  <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />

                  <input
                    type="text"
                    placeholder="Search by product name, SKU or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-10 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10"
                  />

                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1 sm:min-w-[170px]">
                    <FunnelIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />

                    <select
                      value={stockFilter}
                      onChange={(e) =>
                        setStockFilter(e.target.value as StockFilter)
                      }
                      className="w-full appearance-none rounded-xl border border-neutral-200 bg-white py-3 pl-9 pr-9 text-sm font-medium text-neutral-700 outline-none transition focus:border-neutral-900"
                    >
                      <option value="ALL">All stock levels</option>
                      <option value="IN_STOCK">In stock</option>
                      <option value="LOW_STOCK">Low stock</option>
                      <option value="OUT_OF_STOCK">Out of stock</option>
                    </select>

                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  </div>

                  <div className="relative flex-1 sm:min-w-[150px]">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-neutral-200 bg-white py-3 pl-3 pr-9 text-sm font-medium text-neutral-700 outline-none transition focus:border-neutral-900"
                    >
                      <option value="ALL">All statuses</option>
                      <option value="ACTIVE">Active</option>
                      <option value="DRAFT">Draft</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>

                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  </div>
                </div>
              </div>
            </section>

            {/* Empty state */}
            {filtered.length === 0 && (
              <section className="rounded-2xl border border-neutral-200 bg-white px-5 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100">
                  <PhotoIcon className="h-8 w-8 text-neutral-400" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-neutral-900">
                  {products.length === 0
                    ? "Your catalogue is empty"
                    : "No products found"}
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500">
                  {products.length === 0
                    ? "Start showcasing your products by adding your first product to your catalogue."
                    : "We couldn't find any products matching your search or filters. Try changing your search criteria."}
                </p>

                {products.length === 0 ? (
                  <button
                    onClick={openCreate}
                    disabled={!canCreate}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-40"
                  >
                    <PlusIcon className="h-5 w-5" />
                    Add your first product
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setSearch("");
                      setStockFilter("ALL");
                      setStatusFilter("ALL");
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
                  >
                    <XMarkIcon className="h-4 w-4" />
                    Clear filters
                  </button>
                )}
              </section>
            )}

            {/* Product grid */}
            {filtered.length > 0 && (
              <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    confirming={confirmingId === product.id}
                    deleting={deletingId === product.id}
                    onEdit={() => openEdit(product)}
                    onDelete={() => setConfirmingId(product.id)}
                    onCancelDelete={() => setConfirmingId(null)}
                    onConfirmDelete={() => handleDelete(product.id)}
                  />
                ))}
              </section>
            )}

            {/* Bottom summary */}
            {products.length > 0 && (
              <div className="flex flex-col gap-2 border-t border-neutral-200 pt-5 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
                <p>
                  Showing {filtered.length} of {products.length} products
                </p>

                <p>
                  Your product catalogue is managed through KrownBraids.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product form modal */}
      {modalOpen && (
        <ProductFormModal
          product={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </main>
  );
}

/* ----------------------------------
   Statistics card
---------------------------------- */

function StatCard({
  label,
  value,
  icon: Icon,
  description,
  iconStyle,
}: {
  label: string;
  value: number;
  icon: typeof CubeIcon;
  description: string;
  iconStyle: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-500 sm:text-sm">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-2 text-xs text-neutral-400">{description}</p>
    </div>
  );
}

/* ----------------------------------
   Product card
---------------------------------- */

function ProductCard({
  product,
  confirming,
  deleting,
  onEdit,
  onDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  product: Product;
  confirming: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}) {
  const src = imageSrc(product.imageUrl);
  const delivery = deliveryLabel(product);
  const net = computeProductNet(product);
  const stockStatus = getStockStatus(product);

  const hasDiscount =
    product.compareAtPrice != null &&
    product.compareAtPrice > product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) /
          product.compareAtPrice!) *
          100
      )
    : 0;

  const statusStyles: Record<string, string> = {
    ACTIVE: "bg-emerald-50 text-emerald-700",
    DRAFT: "bg-neutral-100 text-neutral-600",
    ARCHIVED: "bg-amber-50 text-amber-700",
  };

  const stockStyles: Record<string, string> = {
    IN_STOCK: "bg-emerald-50 text-emerald-700",
    LOW_STOCK: "bg-amber-50 text-amber-700",
    OUT_OF_STOCK: "bg-red-50 text-red-700",
  };

  return (
    <article
      className={`group overflow-hidden rounded-2xl border bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md ${
        confirming
          ? "border-red-200"
          : "border-neutral-200 hover:border-neutral-300"
      }`}
    >
      {/* Product image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <PhotoIcon className="h-12 w-12 text-neutral-300" />
          </div>
        )}

        {/* Product status */}
        <div className="absolute left-3 top-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-semibold shadow-sm ${
              statusStyles[product.status?.toUpperCase()] ||
              "bg-neutral-100 text-neutral-700"
            }`}
          >
            {product.status || "Unknown"}
          </span>
        </div>

        {/* Discount */}
        {hasDiscount && (
          <div className="absolute right-3 top-3">
            <span className="rounded-full bg-neutral-900 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm">
              {discountPercentage}% OFF
            </span>
          </div>
        )}

        {/* Category */}
        {product.category && (
          <div className="absolute bottom-3 left-3">
            <span className="rounded-lg bg-white/95 px-2.5 py-1.5 text-[10px] font-semibold text-neutral-700 shadow-sm backdrop-blur">
              {product.category}
            </span>
          </div>
        )}
      </div>

      {/* Product details */}
      <div className="space-y-4 p-5">
        {/* Name and SKU */}
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-neutral-900">
            {product.name}
          </h3>

          <p className="mt-1 text-xs text-neutral-400">
            {product.sku ? `SKU: ${product.sku}` : "No SKU assigned"}
          </p>
        </div>

        {/* Price */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
              Selling price
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-xl font-bold text-neutral-900">
                {formatCurrency(product.price)}
              </span>

              {hasDiscount && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${
              stockStyles[stockStatus]
            }`}
          >
            {stockLabel(product)}
          </span>
        </div>

        {/* Stock information */}
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-neutral-50 p-3">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
              Available stock
            </p>

            <p className="mt-1 text-sm font-bold text-neutral-900">
              {product.stockQuantity} units
            </p>
          </div>

          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
              Low stock alert
            </p>

            <p className="mt-1 text-sm font-bold text-neutral-900">
              {product.lowStockThreshold ?? 5} units
            </p>
          </div>
        </div>

        {/* Delivery */}
        {delivery && (
          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <TruckIcon className="h-4 w-4 shrink-0 text-neutral-400" />
            {delivery}
          </div>
        )}

        {/* Earnings */}
        <div className="rounded-xl border border-neutral-200 bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100">
                <BanknotesIcon className="h-4 w-4 text-neutral-700" />
              </div>

              <div>
                <p className="text-xs font-semibold text-neutral-900">
                  Your earnings
                </p>
                <p className="text-[10px] text-neutral-400">
                  After commission
                </p>
              </div>
            </div>

            <span className="text-base font-bold text-emerald-700">
              {formatCurrency(net.net)}
            </span>
          </div>
        </div>

        {/* Actions */}
        {!confirming ? (
          <div className="flex gap-2 border-t border-neutral-100 pt-3">
            <button
              onClick={onEdit}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs font-semibold text-neutral-700 transition hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            >
              <PencilSquareIcon className="h-4 w-4" />
              Edit product
            </button>

            <button
              onClick={onDelete}
              aria-label={`Delete ${product.name}`}
              className="inline-flex items-center justify-center rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-neutral-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3">
            <p className="text-sm font-semibold text-red-900">
              Delete this product?
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              This action cannot be undone.
            </p>

            <div className="mt-3 flex gap-2">
              <button
                onClick={onCancelDelete}
                disabled={deleting}
                className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={onConfirmDelete}
                disabled={deleting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <ArrowPathIcon className="h-3.5 w-3.5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <TrashIcon className="h-3.5 w-3.5" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
