
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  Bell,
  LogOut,
  AlertTriangle,
  CheckCircle,
  X,
  Eye,
  EyeOff,
  Shield,
  Download,
  Trash2,
  Mail,
  Loader2,
  Settings2,
  UserRound,
  LockKeyhole,
  ShieldCheck,
  ChevronRight,
  FileJson,
  CircleAlert,
  RefreshCw,
} from "lucide-react";

interface StoredSupplier {
  fullName?: string;
  email?: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface NotificationPrefs {
  orderAlerts: boolean;
  payoutAlerts: boolean;
  productAlerts: boolean;
  subscriptionAlerts: boolean;
  marketingEmails: boolean;
}

const DEFAULT_NOTIFS: NotificationPrefs = {
  orderAlerts: true,
  payoutAlerts: true,
  productAlerts: true,
  subscriptionAlerts: true,
  marketingEmails: false,
};

function validatePassword(pw: string): string[] {
  const errors: string[] = [];

  if (pw.length < 8) errors.push("at least 8 characters");
  if (!/[A-Z]/.test(pw)) errors.push("one uppercase letter");
  if (!/[a-z]/.test(pw)) errors.push("one lowercase letter");
  if (!/[0-9]/.test(pw)) errors.push("one number");
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(pw))
    errors.push("one special character");

  return errors;
}

function passwordStrength(pw: string): {
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
} {
  if (!pw) return { level: 0, label: "", color: "" };

  const checks = [
    pw.length >= 8,
    /[A-Z]/.test(pw),
    /[a-z]/.test(pw),
    /[0-9]/.test(pw),
    /[!@#$%^&*(),.?":{}|<>]/.test(pw),
  ];

  const score = checks.filter(Boolean).length;

  if (score <= 1) return { level: 1, label: "Weak", color: "bg-red-500" };
  if (score === 2) return { level: 2, label: "Fair", color: "bg-orange-500" };
  if (score === 3) return { level: 3, label: "Good", color: "bg-yellow-500" };
  if (score === 4) return { level: 4, label: "Strong", color: "bg-green-500" };

  return { level: 4, label: "Very strong", color: "bg-green-600" };
}

export default function SettingsPage() {
  const router = useRouter();

  const [supplier, setSupplier] = useState<StoredSupplier | null>(null);

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [passwordSaving, setPasswordSaving] = useState(false);

  const [notifs, setNotifs] =
    useState<NotificationPrefs>(DEFAULT_NOTIFS);
  const [notifsLoading, setNotifsLoading] = useState(true);
  const [notifsSaving, setNotifsSaving] = useState(false);

  const [exporting, setExporting] = useState(false);

  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [deactivateConfirmText, setDeactivateConfirmText] = useState("");
  const [deactivating, setDeactivating] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const readProfile = () => {
      try {
        const stored = localStorage.getItem("supplierData");
        if (stored) setSupplier(JSON.parse(stored));
      } catch {
        // Ignore invalid stored supplier data.
      }
    };

    const loadNotifs = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setNotifsLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/auth/notification-preferences", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json().catch(() => ({}));

          if (data.success && data.data) {
            setNotifs({
              orderAlerts: data.data.orderAlerts ?? true,
              payoutAlerts: data.data.payoutAlerts ?? true,
              productAlerts: data.data.productAlerts ?? true,
              subscriptionAlerts:
                data.data.subscriptionAlerts ?? true,
              marketingEmails: data.data.marketingEmails ?? false,
            });
          }
        }
      } catch {
        // Keep defaults on network failure.
      } finally {
        setNotifsLoading(false);
      }
    };

    const pending = window.setTimeout(() => {
      readProfile();
      void loadNotifs();
    }, 0);
    return () => window.clearTimeout(pending);
  }, []);

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4500);
  };

  const handlePasswordSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!passwordForm.currentPassword) {
      showAlert("error", "Please enter your current password.");
      return;
    }

    const errors = validatePassword(passwordForm.newPassword);

    if (errors.length > 0) {
      showAlert(
        "error",
        `Password must contain: ${errors.join(", ")}`
      );
      return;
    }

    if (
      passwordForm.newPassword !== passwordForm.confirmPassword
    ) {
      showAlert("error", "New passwords do not match.");
      return;
    }

    const token = localStorage.getItem("adminToken");

    if (!token) {
      showAlert("error", "Not authenticated.");
      return;
    }

    setPasswordSaving(true);

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          oldPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const text = await res.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server error (${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to change password");
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      showAlert("success", "Password changed successfully.");
    } catch (err) {
      showAlert(
        "error",
        err instanceof Error
          ? err.message
          : "Failed to change password"
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  const toggleNotif = async (key: keyof NotificationPrefs) => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      showAlert("error", "Not authenticated.");
      return;
    }

    const previous = notifs;
    const next = { ...notifs, [key]: !notifs[key] };

    setNotifs(next);
    setNotifsSaving(true);

    try {
      const res = await fetch("/api/auth/notification-preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(next),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setNotifs(previous);
        throw new Error(
          data.message || "Failed to save notification preferences"
        );
      }
    } catch (err) {
      setNotifs(previous);

      showAlert(
        "error",
        err instanceof Error
          ? err.message
          : "Failed to save preferences"
      );
    } finally {
      setNotifsSaving(false);
    }
  };

  const handleExport = async () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      showAlert("error", "Not authenticated.");
      return;
    }

    setExporting(true);

    try {
      const res = await fetch("/api/auth/export-data", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to export data");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const datePart = new Date().toISOString().slice(0, 10);

      a.href = url;
      a.download = `krownbraids-data-export-${datePart}.json`;

      document.body.appendChild(a);
      a.click();
      a.remove();

      URL.revokeObjectURL(url);

      showAlert("success", "Your data export has been downloaded.");
    } catch (err) {
      showAlert(
        "error",
        err instanceof Error ? err.message : "Failed to export data"
      );
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = () => {
    [
      "adminToken",
      "adminData",
      "userId",
      "userRole",
      "supplierData",
      "checkoutId",
    ].forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore storage errors.
      }
    });

    router.replace("/login?reason=signed-out");
  };

  const handleDeactivate = async () => {
    if (deactivateConfirmText !== "DEACTIVATE") return;

    const token = localStorage.getItem("adminToken");

    if (!token) {
      showAlert("error", "Not authenticated.");
      return;
    }

    setDeactivating(true);

    try {
      const res = await fetch("/api/auth/deactivate", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const text = await res.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server error (${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to deactivate account");
      }

      showAlert(
        "success",
        "Your account has been deactivated. You'll be signed out shortly."
      );

      setTimeout(handleLogout, 1500);
    } catch (err) {
      showAlert(
        "error",
        err instanceof Error
          ? err.message
          : "Failed to deactivate account"
      );

      setDeactivating(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") return;

    const token = localStorage.getItem("adminToken");

    if (!token) {
      showAlert("error", "Not authenticated.");
      return;
    }

    setDeleting(true);

    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reason: "User requested deletion from settings",
        }),
      });

      const text = await res.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server error (${res.status})`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete account");
      }

      showAlert(
        "success",
        "Your account has been deleted. You'll be signed out shortly."
      );

      setDeleteModalOpen(false);
      setDeleteConfirmText("");

      setTimeout(handleLogout, 1500);
    } catch (err) {
      showAlert(
        "error",
        err instanceof Error
          ? err.message
          : "Failed to delete account"
      );

      setDeleting(false);
    }
  };

  const pwStrength = passwordStrength(passwordForm.newPassword);

  const initials =
    supplier?.fullName
      ?.trim()
      .split(/\s+/)
      .map((part) => part.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "S";

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
      {/* Page heading */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
          <Settings2 className="h-4 w-4" />
          Account management
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              Settings
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-500">
              Manage your account, security preferences, notifications
              and personal data.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Account settings
          </div>
        </div>
      </div>

      {/* Feedback alert */}
      {alert && (
        <div
          role="alert"
          className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 text-sm shadow-sm ${
            alert.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <div className="mt-0.5">
            {alert.type === "success" ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
          </div>

          <p className="min-w-0 flex-1 leading-5">{alert.message}</p>

          <button
            type="button"
            onClick={() => setAlert(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Account overview */}
      <div className="mb-9 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-neutral-950 text-lg font-bold text-white shadow-sm">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-neutral-950">
                {supplier?.fullName || "Supplier account"}
              </p>
              <p className="mt-1 truncate text-sm text-neutral-500">
                {supplier?.email || "Email not available"}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-green-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Account overview
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-neutral-100 bg-neutral-50 px-3 py-2 sm:self-center">
            <UserRound className="h-4 w-4 text-neutral-400" />
            <span className="text-xs font-medium text-neutral-600">
              Supplier profile
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-neutral-100 border-t border-neutral-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
            <Mail className="h-4 w-4 text-neutral-400" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Email address
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-neutral-700">
                {supplier?.email || "Not available"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
            <LockKeyhole className="h-4 w-4 text-neutral-400" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Security
              </p>
              <p className="mt-0.5 text-xs font-medium text-neutral-700">
                Password protected
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Security section */}
      <SectionHeading
        icon={<KeyRound className="h-4 w-4" />}
        title="Security"
        description="Keep your account secure by updating your password."
      />

      <section className="mb-9 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
            <Shield className="h-4 w-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-900">
              Change password
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Update your sign-in credentials.
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePasswordSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <Field label="Current password">
                <PasswordInput
                  value={passwordForm.currentPassword}
                  visible={showPasswords.current}
                  onChange={(value) =>
                    setPasswordForm((p) => ({
                      ...p,
                      currentPassword: value,
                    }))
                  }
                  onToggle={() =>
                    setShowPasswords((s) => ({
                      ...s,
                      current: !s.current,
                    }))
                  }
                  placeholder="Enter your current password"
                />
              </Field>
            </div>

            <Field label="New password">
              <PasswordInput
                value={passwordForm.newPassword}
                visible={showPasswords.next}
                onChange={(value) =>
                  setPasswordForm((p) => ({
                    ...p,
                    newPassword: value,
                  }))
                }
                onToggle={() =>
                  setShowPasswords((s) => ({
                    ...s,
                    next: !s.next,
                  }))
                }
                placeholder="Create a new password"
              />

              {passwordForm.newPassword && (
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                      Password strength
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-600">
                      {pwStrength.label}
                    </span>
                  </div>

                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          level <= pwStrength.level
                            ? pwStrength.color
                            : "bg-neutral-100"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </Field>

            <Field label="Confirm new password">
              <PasswordInput
                value={passwordForm.confirmPassword}
                visible={showPasswords.confirm}
                onChange={(value) =>
                  setPasswordForm((p) => ({
                    ...p,
                    confirmPassword: value,
                  }))
                }
                onToggle={() =>
                  setShowPasswords((s) => ({
                    ...s,
                    confirm: !s.confirm,
                  }))
                }
                placeholder="Confirm your new password"
              />

              {passwordForm.confirmPassword && (
                <p
                  className={`mt-2 text-xs ${
                    passwordForm.confirmPassword ===
                    passwordForm.newPassword
                      ? "text-green-700"
                      : "text-red-600"
                  }`}
                >
                  {passwordForm.confirmPassword ===
                  passwordForm.newPassword
                    ? "Passwords match"
                    : "Passwords do not match"}
                </p>
              )}
            </Field>
          </div>

          <div className="flex flex-col gap-3 border-t border-neutral-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-neutral-400">
              Use at least 8 characters, including uppercase,
              lowercase, a number and a special character.
            </p>

            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {passwordSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Update password
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Notification section */}
      <SectionHeading
        icon={<Bell className="h-4 w-4" />}
        title="Notifications"
        description="Choose which updates you want to receive."
        trailing={
          notifsSaving ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-400">
              <Loader2 className="h-3 w-3 animate-spin" />
              Saving
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-green-700">
              <CheckCircle className="h-3.5 w-3.5" />
              Preferences
            </span>
          )
        }
      />

      <section className="mb-9 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {notifsLoading ? (
          <div className="space-y-5 p-5 sm:p-6">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center justify-between gap-4"
              >
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-32 rounded bg-neutral-200" />
                  <div className="h-3 w-56 max-w-full rounded bg-neutral-100" />
                </div>
                <div className="h-6 w-11 rounded-full bg-neutral-200" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="border-b border-neutral-100 px-5 py-4 sm:px-6">
              <p className="text-xs font-medium text-neutral-500">
                Notification preferences
              </p>
            </div>

            <div className="divide-y divide-neutral-100">
              <Toggle
                label="Order alerts"
                description="New orders, cancellations and customer messages."
                checked={notifs.orderAlerts}
                onChange={() => toggleNotif("orderAlerts")}
                disabled={notifsSaving}
              />

              <Toggle
                label="Payout alerts"
                description="When funds are released or paid out to your bank."
                checked={notifs.payoutAlerts}
                onChange={() => toggleNotif("payoutAlerts")}
                disabled={notifsSaving}
              />

              <Toggle
                label="Product alerts"
                description="Low stock warnings and product approval updates."
                checked={notifs.productAlerts}
                onChange={() => toggleNotif("productAlerts")}
                disabled={notifsSaving}
              />

              <Toggle
                label="Subscription reminders"
                description="Renewal reminders and payment confirmations."
                checked={notifs.subscriptionAlerts}
                onChange={() => toggleNotif("subscriptionAlerts")}
                disabled={notifsSaving}
              />

              <Toggle
                label="Marketing emails"
                description="Product tips, platform updates and occasional offers."
                checked={notifs.marketingEmails}
                onChange={() => toggleNotif("marketingEmails")}
                disabled={notifsSaving}
              />
            </div>
          </>
        )}
      </section>

      {/* Data and privacy */}
      <SectionHeading
        icon={<ShieldCheck className="h-4 w-4" />}
        title="Data & Privacy"
        description="Access your account data and privacy information."
      />

      <section className="mb-9 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
              <FileJson className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900">
                Export your data
              </p>
              <p className="mt-1 max-w-lg text-xs leading-5 text-neutral-500">
                Download a JSON copy of your account, business and
                product information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {exporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download data
              </>
            )}
          </button>
        </div>

        <div className="border-t border-neutral-100">
          <a
            href="/privacy"
            className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-neutral-50 sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500">
                <Mail className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-medium text-neutral-800">
                  Privacy policy
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Learn how we handle your personal data.
                </p>
              </div>
            </div>

            <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-neutral-800" />
          </a>
        </div>
      </section>

      {/* Session */}
      <SectionHeading
        icon={<LogOut className="h-4 w-4" />}
        title="Session"
        description="Manage your current sign-in session."
      />

      <section className="mb-9 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
              <LogOut className="h-4 w-4" />
            </div>

            <div>
              <p className="text-sm font-semibold text-neutral-900">
                Sign out of your account
              </p>
              <p className="mt-1 text-xs leading-5 text-neutral-500">
                End your current session and return to the login page.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50 sm:w-auto"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </section>

      {/* Danger zone */}
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <AlertTriangle className="h-4 w-4" />
        </div>

        <div>
          <h2 className="text-sm font-bold text-red-700">
            Danger zone
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Actions that affect the availability or existence of your account.
          </p>
        </div>
      </div>

      <section
        id="danger-zone"
        className="mb-8 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm"
      >
        {/* Deactivate */}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <CircleAlert className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900">
                Deactivate account
              </p>
              <p className="mt-1 max-w-xl text-xs leading-5 text-neutral-500">
                Your products and orders will be hidden from the
                marketplace. Contact support to reactivate later.
                Your data is kept while the account is deactivated.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDeactivateModalOpen(true)}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 sm:w-auto"
          >
            Deactivate account
          </button>
        </div>

        <div className="border-t border-red-100" />

        {/* Delete */}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900">
                Permanently delete account
              </p>
              <p className="mt-1 max-w-xl text-xs leading-5 text-neutral-500">
                Permanently delete your account and associated data,
                including products and profile information. Existing
                orders are retained for legal and tax requirements.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDeleteModalOpen(true)}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 sm:w-auto"
          >
            <Trash2 className="h-4 w-4" />
            Delete account
          </button>
        </div>
      </section>

      {/* Deactivate confirmation modal */}
      {deactivateModalOpen && (
        <ConfirmationModal
          title="Deactivate account?"
          description="Your products and orders will be hidden from the marketplace. You can contact support to reactivate your account."
          icon={<AlertTriangle className="h-5 w-5" />}
          confirmLabel="Deactivate account"
          loadingLabel="Deactivating..."
          confirmText="DEACTIVATE"
          value={deactivateConfirmText}
          onChange={setDeactivateConfirmText}
          onClose={() => {
            if (deactivating) return;
            setDeactivateModalOpen(false);
            setDeactivateConfirmText("");
          }}
          onConfirm={handleDeactivate}
          loading={deactivating}
          danger
        />
      )}

      {/* Delete confirmation modal */}
      {deleteModalOpen && (
        <ConfirmationModal
          title="Delete account permanently?"
          description="This action cannot be undone. Your supplier profile, products, images and subscription record will be deleted. Existing orders are retained for legal and tax requirements."
          icon={<Trash2 className="h-5 w-5" />}
          confirmLabel="Delete account"
          loadingLabel="Deleting..."
          confirmText="DELETE"
          value={deleteConfirmText}
          onChange={setDeleteConfirmText}
          onClose={() => {
            if (deleting) return;
            setDeleteModalOpen(false);
            setDeleteConfirmText("");
          }}
          onConfirm={handleDeleteAccount}
          loading={deleting}
          danger
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable components                                                        */
/* -------------------------------------------------------------------------- */

function SectionHeading({
  icon,
  title,
  description,
  trailing,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 shadow-sm">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-neutral-900">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            {description}
          </p>
        </div>
      </div>

      {trailing}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
        {label}
      </label>
      {children}
    </div>
  );
}

function PasswordInput({
  value,
  visible,
  onChange,
  onToggle,
  placeholder,
}: {
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 py-3 pl-3.5 pr-11 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10"
      />

      <button
        type="button"
        onClick={onToggle}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-neutral-50/70 sm:px-6">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-neutral-800">
          {label}
        </p>
        <p className="mt-1 text-xs leading-5 text-neutral-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/20 focus:ring-offset-2 ${
          checked ? "bg-neutral-950" : "bg-neutral-200"
        } ${
          disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer"
        }`}
      >
        <span
          className={`h-4.5 w-4.5 absolute rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-[23px]" : "translate-x-[3px]"
          }`}
        />
      </button>
    </div>
  );
}

function ConfirmationModal({
  title,
  description,
  icon,
  confirmLabel,
  loadingLabel,
  confirmText,
  value,
  onChange,
  onClose,
  onConfirm,
  loading,
  danger,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  confirmLabel: string;
  loadingLabel: string;
  confirmText: string;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  danger?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl"
      >
        <div
          className={`border-b px-5 py-5 sm:px-6 ${
            danger
              ? "border-red-100 bg-red-50/70"
              : "border-neutral-100 bg-neutral-50"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                danger
                  ? "bg-red-100 text-red-600"
                  : "bg-neutral-200 text-neutral-700"
              }`}
            >
              {icon}
            </div>

            <div className="min-w-0 flex-1">
              <h3
                id="confirmation-title"
                className="text-base font-bold text-neutral-950"
              >
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-neutral-600">
                {description}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              aria-label="Close dialog"
              className="rounded-lg p-1 text-neutral-400 transition hover:bg-black/5 hover:text-neutral-700 disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <p className="mb-2 text-xs text-neutral-600">
              Type{" "}
              <span className="font-mono font-bold text-red-600">
                {confirmText}
              </span>{" "}
              to confirm.
            </p>

            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={confirmText}
              autoFocus
              disabled={loading}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 font-mono text-sm text-neutral-900 outline-none transition placeholder:font-sans placeholder:text-neutral-400 focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-500/10"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={value !== confirmText || loading}
              className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {loadingLabel}
                </span>
              ) : (
                confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
