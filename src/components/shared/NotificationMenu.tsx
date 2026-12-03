"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, Check, X } from "lucide-react";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  message: string;
  readAt: string | null;
  createdAt: string;
};

export function NotificationMenu({ scope }: { scope: "client" | "platform" }) {
  const endpoint = `/api/v1/${scope}/notifications`;
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  const fetchNotifications = useCallback(async () => {
    const response = await fetch(endpoint, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error ?? "Notifications could not be loaded.");
    }
    return result.data as NotificationItem[];
  }, [endpoint]);

  useEffect(() => {
    let active = true;
    fetchNotifications()
      .then((items) => {
        if (active) {
          setNotifications(items);
          setError("");
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Notifications could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchNotifications]);

  async function loadNotifications() {
    setLoading(true);
    setError("");
    try {
      setNotifications(await fetchNotifications());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Notifications could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  async function markRead(id: string, read: boolean) {
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${endpoint}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error ?? "Notification could not be updated.");
      }
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, readAt: result.data.readAt }
            : notification
        )
      );
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Notification could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  async function markAllRead() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error ?? "Notifications could not be updated.");
      }
      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, readAt: notification.readAt ?? readAt }))
      );
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Notifications could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="relative rounded-lg p-2 text-[#64748B] hover:bg-[#DCE3EB]"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) void loadNotifications();
        }}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B42318] px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label="Notifications"
          className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[#D4DDE6] bg-white shadow-xl"
        >
          <header className="flex items-center justify-between border-b border-[#D4DDE6] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#24364B]">Notifications</h2>
              <p className="text-xs text-[#64748B]">
                {scope === "client" ? "Your workspace" : "Platform"}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={unreadCount === 0 || saving}
                onClick={() => void markAllRead()}
                className="rounded px-2 py-1 text-xs font-medium text-[#405B78] hover:bg-[#EDF1F5] disabled:opacity-50"
              >
                Mark all read
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="rounded p-1 text-[#64748B] hover:bg-[#EDF1F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>
          {error && <p role="alert" className="px-4 py-3 text-xs text-red-700">{error}</p>}
          {loading && notifications.length === 0 ? (
            <p role="status" className="px-4 py-6 text-sm text-[#64748B]">Loading notifications…</p>
          ) : notifications.length === 0 ? (
            <p className="px-4 py-6 text-sm text-[#64748B]">You’re all caught up.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-[#EDF1F5] overflow-y-auto">
              {notifications.map((notification) => (
                <li key={notification.id} className={notification.readAt ? "bg-white" : "bg-[#F7F9FC]"}>
                  <div className="flex items-start gap-3 px-4 py-3">
                    <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${notification.readAt ? "bg-transparent" : "bg-[#405B78]"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#263445]">{notification.title}</p>
                      <p className="mt-1 text-xs leading-5 text-[#64748B]">{notification.message}</p>
                      <time className="mt-1 block text-[11px] text-[#64748B]" dateTime={notification.createdAt}>
                        {new Date(notification.createdAt).toLocaleString()}
                      </time>
                    </div>
                    {!notification.readAt && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void markRead(notification.id, true)}
                        aria-label={`Mark ${notification.title} as read`}
                        className="rounded p-1 text-[#405B78] hover:bg-[#DCE3EB] disabled:opacity-50"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
