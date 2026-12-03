
"use client";

import { useEffect, useRef, useState } from "react";
import {
  XMarkIcon,
  PhotoIcon,
  CubeIcon,
  TagIcon,
  CurrencyPoundIcon,
  TruckIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowUpTrayIcon,
} from "@heroicons/react/24/outline";
import type { Product } from "./page";

interface Props {
  product: Product | null;
  onClose: () => void;
  onSaved: (saved: Product, isNew: boolean) => void;
}

interface FormState {
  name: string;
  description: string;
  sku: string;
  category: string;
  price: string;
  compareAtPrice: string;
  stockQuantity: string;
  lowStockThreshold: string;
  estimatedDeliveryDays: string;
  status: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
}

const EMPTY: FormState = {
  name: "",
  description: "",
  sku: "",
  category: "",
  price: "",
  compareAtPrice: "",
  stockQuantity: "0",
  lowStockThreshold: "5",
  estimatedDeliveryDays: "",
  status: "ACTIVE",
};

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

export function ProductFormModal({ product, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(() =>
    product
      ? {
          name: product.name || "",
          description: product.description || "",
          sku: product.sku || "",
          category: product.category || "",
          price: String(product.price ?? ""),
          compareAtPrice:
            product.compareAtPrice != null
              ? String(product.compareAtPrice)
              : "",
          stockQuantity: String(product.stockQuantity ?? 0),
          lowStockThreshold: String(product.lowStockThreshold ?? 5),
          estimatedDeliveryDays:
            product.estimatedDeliveryDays != null
              ? String(product.estimatedDeliveryDays)
              : "",
          status: product.status || "ACTIVE",
        }
      : EMPTY
  );

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(() =>
    product?.imageUrl ? imageSrc(product.imageUrl) : null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isNew = !product;

  const setField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleClose = () => {
    if (!saving) onClose();
  };

  // Load product categories
  useEffect(() => {
    const loadCategories = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setCategoriesLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/auth/categories", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (data.success && Array.isArray(data.data)) {
          setCategories(data.data);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        setCategoriesLoading(false);
      }
    };

    loadCategories();
  }, []);

  // Close modal using Escape
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [saving, onClose]);

  const handleFileSelect = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPEG, PNG, WebP or GIF image.");
      event.target.value = "";
      return;
    }

    setError(null);
    setImageFile(file);
    setImageRemoved(false);

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result as string);
    };

    reader.onerror = () => {
      setError("Unable to preview this image. Please try another file.");
    };

    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImageRemoved(true);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    const price = Number(form.price);

    if (
      form.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid product price.");
      return;
    }

    const stockQuantity = Number(form.stockQuantity);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (
      !Number.isFinite(stockQuantity) ||
      stockQuantity < 0 ||
      !Number.isInteger(stockQuantity)
    ) {
      setError("Stock quantity must be a whole number of zero or more.");
      return;
    }

    if (
      !Number.isFinite(lowStockThreshold) ||
      lowStockThreshold < 0 ||
      !Number.isInteger(lowStockThreshold)
    ) {
      setError("Low stock alert must be a whole number of zero or more.");
      return;
    }

    const token = localStorage.getItem("adminToken");

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setSaving(true);

    try {
      const compareAtPrice =
        form.compareAtPrice.trim() !== "" &&
        Number(form.compareAtPrice) > 0
          ? Number(form.compareAtPrice)
          : null;

      const deliveryDays =
        form.estimatedDeliveryDays.trim() !== ""
          ? Number(form.estimatedDeliveryDays)
          : null;

      if (
        deliveryDays !== null &&
        (!Number.isInteger(deliveryDays) || deliveryDays < 0)
      ) {
        throw new Error(
          "Estimated delivery must be a whole number of zero or more."
        );
      }

      if (
        form.compareAtPrice.trim() !== "" &&
        (!Number.isFinite(Number(form.compareAtPrice)) ||
          Number(form.compareAtPrice) < 0)
      ) {
        throw new Error("Please enter a valid original price.");
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        sku: form.sku.trim() || null,
        category: form.category.trim() || null,
        price,
        compareAtPrice,
        stockQuantity,
        lowStockThreshold,
        estimatedDeliveryDays: deliveryDays,
        status: form.status,
      };

      const url = isNew
        ? "/api/auth/products"
        : `/api/auth/products/${product.id}`;

      const res = await fetch(url, {
        method: isNew ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const responseText = await res.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(`Server error (${res.status}).`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save product.");
      }

      let saved: Product = data.data;

      // Remove existing image if requested
      if (imageRemoved && product?.imageUrl) {
        const deleteResponse = await fetch(
          `/api/auth/products/${saved.id}/image`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const deleteText = await deleteResponse.text();

        let deleteData;

        try {
          deleteData = JSON.parse(deleteText);
        } catch {
          throw new Error(
            `Image removal failed (${deleteResponse.status}).`
          );
        }

        if (!deleteResponse.ok || !deleteData.success) {
          throw new Error(
            deleteData.message || "Failed to remove product image."
          );
        }

        saved = deleteData.data;
      }

      // Upload replacement image
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);

        const imageResponse = await fetch(
          `/api/auth/products/${saved.id}/image`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          }
        );

        const imageText = await imageResponse.text();

        let imageData;

        try {
          imageData = JSON.parse(imageText);
        } catch {
          throw new Error(
            `Image upload failed (${imageResponse.status}).`
          );
        }

        if (!imageResponse.ok || !imageData.success) {
          throw new Error(
            imageData.message || "Failed to upload product image."
          );
        }

        saved = imageData.data;
      }

      onSaved(saved, isNew);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving the product."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal wrapper */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <div
          className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl sm:rounded-3xl"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 sm:px-7 sm:py-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white">
                <CubeIcon className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <h2
                  id="product-modal-title"
                  className="text-base font-bold tracking-tight text-neutral-900 sm:text-lg"
                >
                  {isNew ? "Add a product" : "Edit product"}
                </h2>

                <p className="mt-0.5 text-xs text-neutral-500">
                  {isNew
                    ? "Add a new item to your product catalogue."
                    : "Update your product information and inventory."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              aria-label="Close modal"
              className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form
            id="product-form"
            onSubmit={handleSubmit}
            className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 py-6 sm:px-7"
          >
            {/* Error */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5"
              >
                <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-red-800">
                    Unable to save product
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-red-700">
                    {error}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="shrink-0 text-red-500 transition hover:text-red-800"
                  aria-label="Dismiss error"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Product image */}
            <section>
              <SectionHeading
                icon={<PhotoIcon className="h-4 w-4" />}
                title="Product image"
                description="Add a clear image to help customers recognise your product."
              />

              <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:flex-row sm:items-center">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center self-center overflow-hidden rounded-xl border border-neutral-200 bg-white sm:self-auto">
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreview}
                      alt="Product preview"
                      className="h-full w-full object-cover"
                      onError={() => setImagePreview(null)}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-neutral-300">
                      <PhotoIcon className="h-9 w-9" />
                      <span className="text-[10px] font-medium">
                        No image
                      </span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <p className="text-sm font-semibold text-neutral-900">
                    {imagePreview
                      ? "Your product image"
                      : "Upload a product image"}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                    Use JPEG, PNG, WebP or GIF. Maximum file size is 5 MB.
                  </p>

                  {imageFile && (
                    <p className="mt-2 truncate text-xs font-medium text-neutral-700">
                      Selected: {imageFile.name}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                    >
                      <ArrowUpTrayIcon className="h-4 w-4" />
                      {imagePreview ? "Change image" : "Choose image"}
                    </button>

                    {imagePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-neutral-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        Remove image
                      </button>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                </div>
              </div>
            </section>

            {/* Basic information */}
            <section>
              <SectionHeading
                icon={<TagIcon className="h-4 w-4" />}
                title="Basic information"
                description="Enter the main details customers will see."
              />

              <div className="mt-4 space-y-4">
                <Field label="Product name" required>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      setField("name", event.target.value)
                    }
                    placeholder="e.g. Premium Braiding Hair — 24 inch"
                    className="form-input"
                    maxLength={150}
                    required
                  />
                </Field>

                <Field label="Description">
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      setField("description", event.target.value)
                    }
                    rows={4}
                    placeholder="Describe the product, its features, materials, colours and other useful details..."
                    className="form-input resize-none"
                  />
                  <p className="mt-1.5 text-[11px] text-neutral-400">
                    Give customers enough information to understand what
                    they are buying.
                  </p>
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="SKU" optional>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(event) =>
                        setField("sku", event.target.value)
                      }
                      placeholder="e.g. BRAID-24-BLK"
                      className="form-input"
                    />
                    <p className="mt-1.5 text-[11px] text-neutral-400">
                      A unique reference to identify this product.
                    </p>
                  </Field>

                  <Field label="Category" optional>
                    <select
                      value={form.category}
                      onChange={(event) =>
                        setField("category", event.target.value)
                      }
                      className="form-input"
                      disabled={categoriesLoading}
                    >
                      <option value="">
                        {categoriesLoading
                          ? "Loading categories..."
                          : categories.length === 0
                          ? "No categories available"
                          : "Select a category"}
                      </option>

                      {form.category &&
                        !categories.some(
                          (category) =>
                            category.name === form.category
                        ) && (
                          <option value={form.category}>
                            {form.category}
                          </option>
                        )}

                      {categories.map((category) => (
                        <option
                          key={category.id}
                          value={category.name}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>
            </section>

            {/* Pricing */}
            <section>
              <SectionHeading
                icon={<CurrencyPoundIcon className="h-4 w-4" />}
                title="Pricing"
                description="Set the selling price and, if applicable, the original price."
              />

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Selling price (£)" required>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-400">
                      £
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.price}
                      onChange={(event) =>
                        setField("price", event.target.value)
                      }
                      placeholder="0.00"
                      className="form-input pl-8"
                      required
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-neutral-400">
                    The price customers pay for this product.
                  </p>
                </Field>

                <Field label="Original price (£)" optional>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-400">
                      £
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.compareAtPrice}
                      onChange={(event) =>
                        setField("compareAtPrice", event.target.value)
                      }
                      placeholder="e.g. 20.00"
                      className="form-input pl-8"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-400">
                    The price before a discount. Leave blank if the
                    product is not on sale.
                  </p>
                </Field>
              </div>
            </section>

            {/* Inventory */}
            <section>
              <SectionHeading
                icon={<CubeIcon className="h-4 w-4" />}
                title="Inventory"
                description="Keep track of how many units you have available."
              />

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Available stock">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stockQuantity}
                    onChange={(event) =>
                      setField("stockQuantity", event.target.value)
                    }
                    className="form-input"
                  />
                  <p className="mt-1.5 text-[11px] text-neutral-400">
                    Number of units currently available.
                  </p>
                </Field>

                <Field label="Low stock alert">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.lowStockThreshold}
                    onChange={(event) =>
                      setField(
                        "lowStockThreshold",
                        event.target.value
                      )
                    }
                    className="form-input"
                  />
                  <p className="mt-1.5 text-[11px] text-neutral-400">
                    Get an alert when stock reaches this number.
                  </p>
                </Field>
              </div>
            </section>

            {/* Delivery */}
            <section>
              <SectionHeading
                icon={<TruckIcon className="h-4 w-4" />}
                title="Delivery information"
                description="Let customers know how long delivery is expected to take."
              />

              <div className="mt-4">
                <Field label="Estimated delivery time" optional>
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={form.estimatedDeliveryDays}
                        onChange={(event) =>
                          setField(
                            "estimatedDeliveryDays",
                            event.target.value
                          )
                        }
                        placeholder="e.g. 3"
                        className="form-input"
                      />
                    </div>
                    <span className="shrink-0 text-xs font-medium text-neutral-500">
                      Business days
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-400">
                    Leave blank if delivery time varies by order. Enter
                    0 for same-day dispatch.
                  </p>
                </Field>
              </div>
            </section>

            {/* Product status */}
            <section>
              <SectionHeading
                icon={<CheckCircleIcon className="h-4 w-4" />}
                title="Product visibility"
                description="Choose whether this product is available in your catalogue."
              />

              <div className="mt-4">
                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setField("status", event.target.value)
                    }
                    className="form-input"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </Field>

                <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        form.status === "ACTIVE"
                          ? "bg-emerald-500"
                          : form.status === "DRAFT"
                          ? "bg-amber-500"
                          : "bg-neutral-400"
                      }`}
                    />

                    <div>
                      <p className="text-xs font-semibold text-neutral-800">
                        {form.status === "ACTIVE"
                          ? "Active product"
                          : form.status === "DRAFT"
                          ? "Draft product"
                          : "Archived product"}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-500">
                        {form.status === "ACTIVE"
                          ? "This product is marked as active and can be made available to customers."
                          : form.status === "DRAFT"
                          ? "This product is saved as a draft and is not yet published."
                          : "This product is archived and is no longer intended for sale."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </form>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="hidden text-[11px] text-neutral-400 sm:block">
              {isNew
                ? "Your product will be added to your catalogue."
                : "Your changes will be saved to this product."}
            </p>

            <div className="flex w-full gap-3 sm:w-auto">
              <button
                type="button"
                onClick={handleClose}
                disabled={saving}
                className="flex-1 rounded-xl border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
              >
                Cancel
              </button>

              <button
                type="submit"
                form="product-form"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[150px] sm:flex-none"
              >
                {saving ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Saving...
                  </>
                ) : (
                  <>
                    {isNew ? "Create product" : "Save changes"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .form-input {
          width: 100%;
          min-width: 0;
          border: 1px solid #e5e5e5;
          border-radius: 0.75rem;
          background: #ffffff;
          padding: 0.75rem 0.875rem;
          color: #171717;
          font-size: 0.875rem;
          line-height: 1.5;
          outline: none;
          transition:
            border-color 0.15s ease,
            box-shadow 0.15s ease,
            background-color 0.15s ease;
        }

        .form-input:hover {
          border-color: #a3a3a3;
        }

        .form-input:focus {
          border-color: #171717;
          box-shadow: 0 0 0 3px rgba(23, 23, 23, 0.08);
        }

        .form-input::placeholder {
          color: #a3a3a3;
        }

        .form-input:disabled {
          cursor: not-allowed;
          background: #fafafa;
          color: #a3a3a3;
        }

        select.form-input {
          cursor: pointer;
        }

        textarea.form-input {
          min-height: 100px;
        }
      `}</style>
    </>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
        {icon}
      </div>

      <div className="min-w-0">
        <h3 className="text-sm font-bold text-neutral-900">{title}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  required = false,
  optional = false,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
        {label}

        {required && <span className="text-red-500">*</span>}

        {optional && (
          <span className="font-normal text-neutral-400">
            (Optional)
          </span>
        )}
      </label>

      {children}
    </div>
  );
}
