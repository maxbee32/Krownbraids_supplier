
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BellIcon,
  CheckIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  BellAlertIcon,
  ClockIcon,
  InboxIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

interface NotificationRow {
  id: number;
  eventId: string | null;
  subject: string | null;
  message: string;
  read: boolean;
  createdAt: string;
  recipientType: string;
}

type Filter = "all" | "unread";
type Tone = "info" | "warning" | "success";

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();

  if (Number.isNaN(then)) return "";

  const diffMs = Math.max(0, Date.now() - then);
  const mins = Math.floor(diffMs / 60000);

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function fullDate(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toneFromSubject(subject: string | null): Tone {
  const s = (subject || "").toLowerCase();

  if (
    s.includes("expired") ||
    s.includes("rejected") ||
    s.includes("failed") ||
    s.includes("declined")
  ) {
    return "warning";
  }

  if (
    s.includes("confirmed") ||
    s.includes("approved") ||
    s.includes("payment") ||
    s.includes("received") ||
    s.includes("completed") ||
    s.includes("success")
  ) {
    return "success";
  }

  return "info";
}

const toneConfig = {
  info: {
    icon: InformationCircleIcon,
    iconStyle: "bg-sky-50 text-sky-600 ring-sky-100",
    label: "Information",
    dot: "bg-sky-500",
  },
  warning: {
    icon: ExclamationTriangleIcon,
    iconStyle: "bg-amber-50 text-amber-600 ring-amber-100",
    label: "Attention",
    dot: "bg-amber-500",
  },
  success: {
    icon: CheckCircleIcon,
    iconStyle: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    label: "Update",
    dot: "bg-emerald-500",
  },
};

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [unread, setUnread] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [markingIds, setMarkingIds] = useState<number[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const url =
        filter === "unread"
          ? "/api/auth/notifications?unread=true"
          : "/api/auth/notifications";

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Failed to load notifications");
      }

      setItems(data.notifications ?? []);
      setUnread(data.unread ?? 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    const pending = window.setTimeout(load, 0);
    return () => window.clearTimeout(pending);
  }, [load]);

  const handleMarkRead = async (id: number) => {
    const token = localStorage.getItem("adminToken");

    if (!token || markingIds.includes(id)) return;

    const previousItems = items;
    const previousUnread = unread;

    setMarkingIds((prev) => [...prev, id]);

    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

    setUnread((prev) => Math.max(0, prev - 1));

    try {
      const res = await fetch(`/api/auth/notifications/${id}/read`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Unable to mark notification as read");
      }

      if (filter === "unread") {
        setItems((prev) => prev.filter((n) => n.id !== id));
      }
    } catch {
      setItems(previousItems);
      setUnread(previousUnread);
      setError("Failed to mark notification as read. Please try again.");
    } finally {
      setMarkingIds((prev) => prev.filter((itemId) => itemId !== id));
    }
  };

  const handleMarkAllRead = async () => {
    const token = localStorage.getItem("adminToken");

    if (!token || markingAll) return;

    setMarkingAll(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/notifications/read-all", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Failed to mark all as read");
      }

      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to mark all as read"
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const displayedUnread = items.filter((item) => !item.read).length;

  return (
    <div className="min-h-screen bg-neutral-50/70">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">

        {/* Page heading */}
        <div className="mb-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-sm">
                  <BellIcon className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
                  Your activity
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                Notifications
              </h1>

              <p className="mt-1.5 max-w-lg text-sm leading-6 text-neutral-500">
                Stay up to date with payments, orders, account activity and
                important updates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {unread > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  disabled={markingAll}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 text-xs font-semibold text-neutral-700 shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircleIcon className="h-4 w-4" />
                  {markingAll ? "Updating..." : "Mark all as read"}
                </button>
              )}

              <button
                onClick={load}
                disabled={loading}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ArrowPathIcon
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Overview cards */}
        <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-neutral-500">
                  Unread notifications
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold tracking-tight text-neutral-950 tabular-nums">
                    {unread}
                  </span>
                  <span className="text-xs text-neutral-400">
                    {unread === 1 ? "notification" : "notifications"}
                  </span>
                </div>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                <BellAlertIcon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  unread > 0 ? "bg-blue-500" : "bg-emerald-500"
                }`}
              />
              <span className="text-xs text-neutral-500">
                {unread > 0
                  ? "You have updates waiting"
                  : "You're all caught up"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-neutral-500">
                  Notifications displayed
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 tabular-nums">
                  {items.length}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                <InboxIcon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <SparklesIcon className="h-3.5 w-3.5 text-neutral-400" />
              <span className="text-xs text-neutral-500">
                {filter === "unread"
                  ? "Showing unread updates"
                  : "Showing all your updates"}
              </span>
            </div>
          </div>
        </div>

        {/* Notification section */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">

          {/* List heading */}
          <div className="border-b border-neutral-100 px-4 py-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-bold text-neutral-900">
                  Recent activity
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Your latest account notifications
                </p>
              </div>

              <div className="inline-flex w-fit items-center rounded-xl bg-neutral-100 p-1">
                <button
                  onClick={() => setFilter("all")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    filter === "all"
                      ? "bg-white text-neutral-900 shadow-sm"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  All
                </button>

                <button
                  onClick={() => setFilter("unread")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    filter === "unread"
                      ? "bg-white text-neutral-900 shadow-sm"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  Unread
                  {unread > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        filter === "unread"
                          ? "bg-neutral-900 text-white"
                          : "bg-neutral-200 text-neutral-600"
                      }`}
                    >
                      {unread}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mx-4 mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 sm:mx-6">
              <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-red-800">
                  Something went wrong
                </p>
                <p className="mt-0.5 text-xs text-red-700">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-xs font-semibold text-red-700 hover:text-red-900"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && items.length === 0 && (
            <div className="divide-y divide-neutral-100">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4 px-4 py-5 sm:px-6">
                  <div className="h-11 w-11 flex-shrink-0 animate-pulse rounded-xl bg-neutral-100" />
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex justify-between gap-4">
                      <div className="h-3.5 w-36 animate-pulse rounded bg-neutral-200" />
                      <div className="h-3 w-14 animate-pulse rounded bg-neutral-100" />
                    </div>
                    <div className="h-3 w-full max-w-lg animate-pulse rounded bg-neutral-100" />
                    <div className="h-3 w-2/3 max-w-sm animate-pulse rounded bg-neutral-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && items.length === 0 && (
            <div className="px-5 py-16 text-center sm:py-20">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50">
                <BellIcon className="h-7 w-7 text-neutral-400" />
              </div>

              <h3 className="text-base font-bold text-neutral-900">
                {filter === "unread"
                  ? "You're all caught up"
                  : "No notifications yet"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-neutral-500">
                {filter === "unread"
                  ? "There are no unread notifications. You've checked everything."
                  : "When there are payment confirmations, order updates or important account alerts, they'll appear here."}
              </p>

              {filter === "unread" && (
                <button
                  onClick={() => setFilter("all")}
                  className="mt-5 text-xs font-semibold text-neutral-900 underline underline-offset-4 hover:text-neutral-600"
                >
                  View all notifications
                </button>
              )}
            </div>
          )}

          {/* Notification list */}
          {items.length > 0 && (
            <div className="divide-y divide-neutral-100">
              {items.map((notification) => {
                const tone = toneFromSubject(notification.subject);
                const config = toneConfig[tone];
                const Icon = config.icon;
                const isMarking = markingIds.includes(notification.id);

                return (
                  <article
                    key={notification.id}
                    className={`group relative px-4 py-5 transition-colors hover:bg-neutral-50/80 sm:px-6 ${
                      !notification.read ? "bg-neutral-50/50" : "bg-white"
                    }`}
                  >
                    {!notification.read && (
                      <span className="absolute bottom-0 left-0 top-0 w-[3px] bg-neutral-900" />
                    )}

                    <div className="flex items-start gap-3.5 sm:gap-4">
                      {/* Icon */}
                      <div
                        className={`relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ring-1 ${config.iconStyle}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 items-center gap-2">
                            <h3
                              className={`truncate text-sm ${
                                notification.read
                                  ? "font-semibold text-neutral-700"
                                  : "font-bold text-neutral-950"
                              }`}
                            >
                              {notification.subject || "Notification"}
                            </h3>

                            {!notification.read && (
                              <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-600" />
                            )}
                          </div>

                          <div className="flex flex-shrink-0 items-center gap-1.5 text-neutral-400">
                            <ClockIcon className="h-3.5 w-3.5" />
                            <span
                              className="text-[11px] font-medium"
                              title={fullDate(notification.createdAt)}
                            >
                              {relativeTime(notification.createdAt)}
                            </span>
                          </div>
                        </div>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-neutral-600">
                          {notification.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              notification.read
                                ? "bg-neutral-100 text-neutral-500"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                notification.read
                                  ? "bg-neutral-400"
                                  : "bg-blue-500"
                              }`}
                            />
                            {notification.read ? "Read" : "Unread"}
                          </span>

                          {!notification.read && (
                            <button
                              onClick={() => handleMarkRead(notification.id)}
                              disabled={isMarking}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isMarking ? (
                                <ArrowPathIcon className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckIcon className="h-3.5 w-3.5" />
                              )}
                              {isMarking ? "Updating..." : "Mark as read"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Footer */}
          {!loading && items.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-neutral-100 bg-neutral-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[11px] text-neutral-500">
                Showing {items.length}{" "}
                {items.length === 1 ? "notification" : "notifications"}
              </p>

              <p className="text-[11px] text-neutral-400">
                {displayedUnread} unread in this view
              </p>
            </div>
          )}
        </div>

        {/* Bottom note */}
        <div className="mt-5 flex items-center justify-center gap-2 text-center">
          <CheckCircleIcon className="h-3.5 w-3.5 text-neutral-400" />
          <p className="text-[11px] text-neutral-400">
            You&apos;re viewing your latest account updates.
          </p>
        </div>
      </div>
    </div>
  );
}
