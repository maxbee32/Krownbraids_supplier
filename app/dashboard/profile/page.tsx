
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  FileText,
  ShieldCheck,
  CreditCard,
  CheckCircle,
  Clock,
  Pencil,
  X,
  Save,
  AlertCircle,
  KeyRound,
  ExternalLink,
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Hash,
  RefreshCw,
  BriefcaseBusiness,
  Landmark,
  ChevronRight,
  Check,
  Info,
} from "lucide-react";

interface BusinessProfile {
  id: string;
  companyName: string | null;
  companyType: string | null;
  description: string | null;
  email: string | null;
  phoneNumber: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postalCode: string | null;
  registrationNumber: string | null;
  taxId: string | null;
  planName: string | null;
  billingCycle: string | null;
  status: string | null;
  onboardingCompleted: boolean;
  subscriptionStartDate?: string | null;
  subscriptionEndDate?: string | null;
}

interface StoredSupplier {
  fullName?: string;
  email?: string;
}

interface FormState {
  companyName: string;
  companyType: string;
  description: string;
  email: string;
  phoneNumber: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  registrationNumber: string;
  taxId: string;
}

function buildFormState(profile: BusinessProfile): FormState {
  return {
    companyName: profile.companyName ?? "",
    companyType: profile.companyType ?? "",
    description: profile.description ?? "",
    email: profile.email ?? "",
    phoneNumber: profile.phoneNumber ?? "",
    website: profile.website ?? "",
    address: profile.address ?? "",
    city: profile.city ?? "",
    state: profile.state ?? "",
    country: profile.country ?? "United Kingdom",
    postalCode: profile.postalCode ?? "",
    registrationNumber: profile.registrationNumber ?? "",
    taxId: profile.taxId ?? "",
  };
}

function daysRemaining(endDate: string | null | undefined): number | null {
  if (!endDate) return null;

  const end = new Date(endDate).getTime();

  if (Number.isNaN(end)) return null;

  return Math.ceil((end - Date.now()) / (1000 * 60 * 60 * 24));
}

function formatDate(date: string | null | undefined): string {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getInitials(name: string | null | undefined): string {
  if (!name?.trim()) return "B";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [supplier, setSupplier] = useState<StoredSupplier | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [initialForm, setInitialForm] = useState<FormState | null>(null);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    window.setTimeout(() => setAlert(null), 4000);
  };

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      try {
        const stored = localStorage.getItem("supplierData");

        if (stored) {
          setSupplier(JSON.parse(stored));
        }
      } catch {
        // Ignore invalid stored supplier data.
      }

      try {
        const res = await fetch("/api/auth/onboarding/me", {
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
          throw new Error(data.message || "Failed to load profile");
        }

        setProfile(data.data);

        const fs = buildFormState(data.data);

        setForm(fs);
        setInitialForm(fs);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const isDirty = useMemo(() => {
    if (!form || !initialForm) return false;

    return JSON.stringify(form) !== JSON.stringify(initialForm);
  }, [form, initialForm]);

  const setField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleEdit = () => {
    setEditing(true);
    setFieldErrors({});
    setAlert(null);
  };

  const handleCancel = () => {
    if (isDirty) {
      const ok = window.confirm(
        "You have unsaved changes. Discard them?"
      );

      if (!ok) return;
    }

    if (initialForm) {
      setForm(initialForm);
    }

    setEditing(false);
    setFieldErrors({});
    setAlert(null);
  };

  const validate = (f: FormState): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!f.companyName.trim()) {
      errors.companyName = "Company name is required";
    }

    if (!f.email.trim()) {
      errors.email = "Email is required";
    } else if (!validateEmail(f.email)) {
      errors.email = "Enter a valid email address";
    }

    if (f.website && !/^https?:\/\//i.test(f.website)) {
      errors.website = "Website must start with http:// or https://";
    }

    return errors;
  };

  const handleSave = async () => {
    if (!form) return;

    const errors = validate(form);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      showAlert("error", "Please fix the highlighted fields");
      return;
    }

    if (!isDirty) {
      setEditing(false);
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        showAlert("error", "Not authenticated");
        return;
      }

      const res = await fetch("/api/auth/onboarding/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          companyName: form.companyName.trim(),
          companyType: form.companyType,
          description: form.description.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          website: form.website.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: form.country,
          postalCode: form.postalCode.trim(),
          registrationNumber: form.registrationNumber.trim(),
          taxId: form.taxId.trim(),
        }),
      });

      const text = await res.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned non-JSON (${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save profile");
      }

      setProfile(data.data);

      const fs = buildFormState(data.data);

      setForm(fs);
      setInitialForm(fs);
      setEditing(false);
      setFieldErrors({});

      showAlert("success", "Business profile updated successfully");
    } catch (err) {
      showAlert(
        "error",
        err instanceof Error ? err.message : "Failed to save profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const days = daysRemaining(profile?.subscriptionEndDate);
  const isExpired = days !== null && days <= 0;
  const isExpiringSoon = days !== null && days > 0 && days <= 7;

  const accountStatus = profile?.status || "Active";
  const statusIsActive = accountStatus.toLowerCase() === "active";

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-neutral-50/70 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-8 w-56 rounded-lg bg-neutral-200" />
          <div className="h-40 rounded-2xl bg-neutral-200" />
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="h-64 rounded-2xl bg-neutral-200" />
            <div className="h-64 rounded-2xl bg-neutral-200" />
          </div>
          <div className="h-48 rounded-2xl bg-neutral-200" />
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="min-h-[70vh] bg-neutral-50/70 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertCircle className="h-5 w-5" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-neutral-900">
            Unable to load your profile
          </h2>

          <p className="mt-2 text-sm leading-6 text-neutral-600">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!profile || !form) return null;

  return (
    <div className="min-h-screen bg-neutral-50/70">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">

        {/* Page heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
              <Building2 className="h-4 w-4" />
              Supplier account
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              Business Profile
            </h1>

            <p className="mt-1.5 text-sm text-neutral-500">
              Manage your business identity, contact information and account details.
            </p>
          </div>

          {!editing ? (
            <button
              onClick={handleEdit}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800"
            >
              <Pencil className="h-4 w-4" />
              Edit profile
            </button>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <button
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving || !isDirty}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          )}
        </div>

        {/* Alert */}
        {alert && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
              alert.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {alert.type === "success" ? (
              <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            )}

            <span className="flex-1">{alert.message}</span>

            <button
              onClick={() => setAlert(null)}
              aria-label="Dismiss"
              className="opacity-60 transition hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Business identity card */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <div className="h-1 bg-neutral-900" />

          <div className="p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-neutral-900 text-xl font-bold tracking-wide text-white shadow-sm sm:h-20 sm:w-20 sm:text-2xl">
                  {getInitials(profile.companyName)}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl">
                    {profile.companyName || "Your Business"}
                  </h2>

                  <p className="mt-1 text-sm text-neutral-500">
                    {profile.companyType || "Business account"}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        statusIsActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-100 text-neutral-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          statusIsActive ? "bg-emerald-500" : "bg-neutral-400"
                        }`}
                      />
                      {accountStatus}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        profile.onboardingCompleted
                          ? "bg-blue-50 text-blue-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {profile.onboardingCompleted ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {profile.onboardingCompleted
                        ? "Verified onboarding"
                        : "Onboarding incomplete"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:min-w-[230px]">
                <div className="rounded-xl bg-neutral-50 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    Account plan
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-neutral-900">
                    {profile.planName || "No plan"}
                  </p>
                </div>

                <div className="rounded-xl bg-neutral-50 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    Billing
                  </p>
                  <p className="mt-1 truncate text-sm font-bold capitalize text-neutral-900">
                    {profile.billingCycle || "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subscription alert */}
        {(isExpired || isExpiringSoon) && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 ${
              isExpired
                ? "border-red-200 bg-red-50"
                : "border-amber-200 bg-amber-50"
            }`}
          >
            <div
              className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
                isExpired
                  ? "bg-red-100 text-red-600"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <h3
                className={`text-sm font-bold ${
                  isExpired ? "text-red-900" : "text-amber-900"
                }`}
              >
                {isExpired
                  ? "Subscription expired"
                  : `Subscription ending in ${days} day${days === 1 ? "" : "s"}`}
              </h3>

              <p
                className={`mt-1 text-xs leading-5 ${
                  isExpired ? "text-red-700" : "text-amber-800"
                }`}
              >
                {isExpired
                  ? "Your subscription has passed its end date. Review your subscription details for available options."
                  : "Your subscription is approaching its end date. Review your plan to avoid interruption."}
              </p>
            </div>

            <Link
              href="/dashboard/subscription"
              className={`flex-shrink-0 text-xs font-bold underline underline-offset-4 ${
                isExpired ? "text-red-800" : "text-amber-900"
              }`}
            >
              View plan
            </Link>
          </div>
        )}

        {/* Main content */}
        <div className="grid items-start gap-6 lg:grid-cols-2">

          {/* Left column */}
          <div className="space-y-6">

            {/* Company information */}
            <Section
              title="Company information"
              description="Your registered business identity"
              icon={<Building2 className="h-4 w-4" />}
            >
              <Field
                label="Company name"
                required
                error={fieldErrors.companyName}
              >
                {editing ? (
                  <Input
                    value={form.companyName}
                    onChange={(v) => setField("companyName", v)}
                    placeholder="Your business name"
                    hasError={!!fieldErrors.companyName}
                  />
                ) : (
                  <ReadOnly value={profile.companyName} />
                )}
              </Field>

              <Field label="Company type">
                {editing ? (
                  <Select
                    value={form.companyType}
                    onChange={(v) => setField("companyType", v)}
                    options={[
                      { value: "", label: "Select a type" },
                      { value: "Wholesaler", label: "Wholesaler" },
                      { value: "Distributor", label: "Distributor" },
                      { value: "Retailer", label: "Retailer" },
                      { value: "Manufacturer", label: "Manufacturer" },
                      { value: "Other", label: "Other" },
                    ]}
                  />
                ) : (
                  <ReadOnly value={profile.companyType} />
                )}
              </Field>

              <Field label="Business description">
                {editing ? (
                  <Textarea
                    value={form.description}
                    onChange={(v) => setField("description", v)}
                    placeholder="Tell customers about your business..."
                    rows={4}
                  />
                ) : (
                  <ReadOnly value={profile.description} multiline />
                )}
              </Field>
            </Section>

            {/* Contact information */}
            <Section
              title="Contact information"
              description="How customers and partners can reach you"
              icon={<Mail className="h-4 w-4" />}
            >
              <Field
                label="Business email"
                icon={<Mail className="h-3.5 w-3.5" />}
                required
                error={fieldErrors.email}
              >
                {editing ? (
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(v) => setField("email", v)}
                    placeholder="business@example.com"
                    hasError={!!fieldErrors.email}
                  />
                ) : (
                  <ReadOnly value={profile.email} />
                )}
              </Field>

              <Field
                label="Phone number"
                icon={<Phone className="h-3.5 w-3.5" />}
              >
                {editing ? (
                  <Input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(v) => setField("phoneNumber", v)}
                    placeholder="+44 20 1234 5678"
                  />
                ) : (
                  <ReadOnly value={profile.phoneNumber} />
                )}
              </Field>

              <Field
                label="Website"
                icon={<Globe className="h-3.5 w-3.5" />}
                error={fieldErrors.website}
              >
                {editing ? (
                  <Input
                    type="url"
                    value={form.website}
                    onChange={(v) => setField("website", v)}
                    placeholder="https://yourbusiness.com"
                    hasError={!!fieldErrors.website}
                  />
                ) : profile.website ? (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 break-all text-sm font-medium text-neutral-900 hover:underline"
                  >
                    {profile.website}
                    <ExternalLink className="h-3.5 w-3.5 flex-shrink-0 text-neutral-400" />
                  </a>
                ) : (
                  <ReadOnly value={null} />
                )}
              </Field>
            </Section>

            {/* Business address */}
            <Section
              title="Business address"
              description="Your registered business location"
              icon={<MapPin className="h-4 w-4" />}
            >
              <Field label="Street address">
                {editing ? (
                  <Input
                    value={form.address}
                    onChange={(v) => setField("address", v)}
                    placeholder="123 High Street"
                  />
                ) : (
                  <ReadOnly value={profile.address} />
                )}
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="City">
                  {editing ? (
                    <Input
                      value={form.city}
                      onChange={(v) => setField("city", v)}
                      placeholder="London"
                    />
                  ) : (
                    <ReadOnly value={profile.city} />
                  )}
                </Field>

                <Field label="State / Region">
                  {editing ? (
                    <Input
                      value={form.state}
                      onChange={(v) => setField("state", v)}
                      placeholder="Optional"
                    />
                  ) : (
                    <ReadOnly value={profile.state} />
                  )}
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Postal code">
                  {editing ? (
                    <Input
                      value={form.postalCode}
                      onChange={(v) => setField("postalCode", v)}
                      placeholder="SW1A 1AA"
                    />
                  ) : (
                    <ReadOnly value={profile.postalCode} />
                  )}
                </Field>

                <Field label="Country">
                  {editing ? (
                    <Input
                      value={form.country}
                      onChange={(v) => setField("country", v)}
                      placeholder="United Kingdom"
                    />
                  ) : (
                    <ReadOnly value={profile.country} />
                  )}
                </Field>
              </div>
            </Section>
          </div>

          {/* Right column */}
          <div className="space-y-6">

            {/* Legal information */}
            <Section
              title="Legal information"
              description="Business registration and tax details"
              icon={<Landmark className="h-4 w-4" />}
            >
              <Field label="Registration number">
                {editing ? (
                  <Input
                    value={form.registrationNumber}
                    onChange={(v) => setField("registrationNumber", v)}
                    placeholder="Company registration number"
                  />
                ) : (
                  <ReadOnly value={profile.registrationNumber} mono />
                )}
              </Field>

              <Field label="Tax ID">
                {editing ? (
                  <Input
                    value={form.taxId}
                    onChange={(v) => setField("taxId", v)}
                    placeholder="VAT / Tax ID"
                  />
                ) : (
                  <ReadOnly value={profile.taxId} mono />
                )}
              </Field>
            </Section>

            {/* Account information */}
            <Section
              title="Account information"
              description="Your supplier account details"
              icon={<ShieldCheck className="h-4 w-4" />}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem
                  label="Account contact"
                  value={supplier?.fullName || "Not available"}
                />

                <DetailItem
                  label="Login email"
                  value={supplier?.email || "Not available"}
                  breakAll
                />
              </div>

              <div className="border-t border-neutral-100 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
                      <ShieldCheck className="h-4 w-4" />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-neutral-800">
                        Onboarding status
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">
                        {profile.onboardingCompleted
                          ? "Your setup is complete"
                          : "Some setup steps remain"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      profile.onboardingCompleted
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {profile.onboardingCompleted ? "Complete" : "Pending"}
                  </span>
                </div>
              </div>

              <Link
                href="/dashboard/settings/password"
                className="group flex items-center justify-between rounded-xl border border-neutral-200 p-3 transition hover:border-neutral-300 hover:bg-neutral-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                    <KeyRound className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-neutral-800">
                      Password and security
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      Manage your account password
                    </p>
                  </div>
                </div>

                <ChevronRight className="h-4 w-4 text-neutral-400 transition group-hover:translate-x-0.5" />
              </Link>
            </Section>

            {/* Subscription */}
            <Section
              title="Subscription"
              description="Your current plan and billing period"
              icon={<CreditCard className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      Current plan
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-neutral-950">
                      {profile.planName || "No active plan"}
                    </h3>
                    <p className="mt-1 text-xs capitalize text-neutral-500">
                      {profile.billingCycle || "Billing cycle unavailable"}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-neutral-700 shadow-sm ring-1 ring-neutral-200">
                    <CreditCard className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-neutral-200 pt-3">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isExpired
                        ? "bg-red-500"
                        : isExpiringSoon
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />
                  <span className="text-xs font-semibold text-neutral-700">
                    {isExpired
                      ? "Expired"
                      : isExpiringSoon
                      ? "Expiring soon"
                      : "Subscription status"}
                  </span>

                  {days !== null && (
                    <span className="ml-auto text-xs text-neutral-500">
                      {isExpired
                        ? `${Math.abs(days)} days overdue`
                        : `${days} days remaining`}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem
                  label="Start date"
                  value={formatDate(profile.subscriptionStartDate)}
                  icon={<CalendarDays className="h-3.5 w-3.5" />}
                />

                <DetailItem
                  label="End date"
                  value={formatDate(profile.subscriptionEndDate)}
                  icon={<Clock className="h-3.5 w-3.5" />}
                />
              </div>

              <Link
                href="/dashboard/subscription"
                className="flex items-center justify-between rounded-xl bg-neutral-900 px-4 py-3 text-white transition hover:bg-neutral-800"
              >
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <CreditCard className="h-4 w-4" />
                  Manage subscription
                </span>

                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Section>

            {/* Profile guidance */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
                  <Info className="h-4 w-4" />
                </div>

                <div>
                  <h3 className="text-xs font-bold text-neutral-900">
                    Keep your profile up to date
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">
                    Accurate business details help customers and partners
                    identify and contact your business.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile edit actions */}
        {editing && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 p-3 shadow-[0_-8px_25px_rgba(0,0,0,0.06)] backdrop-blur sm:hidden">
            <div className="mx-auto flex max-w-6xl gap-2">
              <button
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-700 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving || !isDirty}
                className="inline-flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-xl bg-neutral-900 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        )}

        {editing && <div className="h-16 sm:hidden" />}
      </div>
    </div>
  );
}

// ─── Reusable components ───

function Section({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-neutral-900">{title}</h2>
          {description && (
            <p className="mt-0.5 text-[11px] text-neutral-500">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-5 p-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  icon,
  required,
  error,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center gap-1.5">
        {icon && <span className="text-neutral-400">{icon}</span>}

        <label className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      </div>

      {children}

      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  );
}

function DetailItem({
  label,
  value,
  icon,
  breakAll,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  breakAll?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
        {icon}
        {label}
      </p>

      <p
        className={`text-sm font-medium text-neutral-800 ${
          breakAll ? "break-all" : "break-words"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function ReadOnly({
  value,
  mono,
  multiline,
}: {
  value: string | null | undefined;
  mono?: boolean;
  multiline?: boolean;
}) {
  if (!value) {
    return (
      <p className="text-sm italic text-neutral-400">
        Not provided
      </p>
    );
  }

  return (
    <p
      className={`break-words text-sm text-neutral-900 ${
        mono ? "font-mono text-xs" : ""
      } ${multiline ? "whitespace-pre-wrap leading-6" : ""}`}
    >
      {value}
    </p>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  hasError?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:ring-2 ${
        hasError
          ? "border-red-300 focus:border-red-500 focus:ring-red-100"
          : "border-neutral-200 focus:border-neutral-900 focus:ring-neutral-100"
      }`}
    />
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full resize-y rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-100"
    />
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-100"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
