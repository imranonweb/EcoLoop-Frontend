"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn, formatDateTime } from "@/lib/utils";
import type { AppNotification, UserRole } from "@/types";
import { Button } from "@/components/ui/button";

function getRequestLink(role: UserRole, requestId?: string): string | null {
  if (!requestId) return null;
  if (role === "customer") return `/dashboard/requests/${requestId}`;
  if (role === "operator") return `/operator/requests/${requestId}`;
  return `/admin/requests`;
}

export function NotificationBell({ role }: { role: UserRole }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        data: AppNotification[];
        unreadCount: number;
      }>("/api/notifications?limit=20");
      setNotifications(res.data || []);
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // Silently ignore transient polling errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        loadNotifications();
      }
    }, 45_000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      loadNotifications();
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleNotificationClick = async (item: AppNotification) => {
    if (!item.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      apiFetch(`/api/notifications/${item._id}/read`, { method: "PATCH" }).catch(
        () => {}
      );
    }

    const link = getRequestLink(role, item.relatedRequestId);
    setOpen(false);
    if (link) {
      router.push(link);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-foreground hover:bg-secondary transition-colors cursor-pointer"
        aria-label="Open notifications"
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#16A34A] px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-2 z-40 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-border bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary/35">
              <div>
                <p className="text-sm font-bold text-[#0F3D2E]">Notifications</p>
                <p className="text-[11px] text-muted-foreground">
                  {unreadCount} unread
                </p>
              </div>
              {unreadCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs text-[#16A34A]"
                  onClick={handleMarkAllRead}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </Button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-border">
              {loading && notifications.length === 0 ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-[#0F3D2E]" />
                </div>
              ) : notifications.length === 0 ? (
                <p className="py-10 px-4 text-center text-xs text-muted-foreground">
                  No notifications yet. Updates about your waste collection
                  requests will appear here.
                </p>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className={cn(
                      "w-full text-left px-4 py-3 transition-colors hover:bg-secondary/45 cursor-pointer flex items-start gap-2.5",
                      !item.isRead && "bg-emerald-50/45"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1.5 h-2 w-2 rounded-full shrink-0",
                        item.isRead ? "bg-transparent" : "bg-[#16A34A]"
                      )}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-bold text-[#0F3D2E]">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.message}
                      </p>
                      <p className="text-[10px] text-muted-foreground/80 pt-0.5">
                        {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
