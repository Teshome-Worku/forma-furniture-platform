"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  getAdminNotificationsAction,
  type AdminNotificationItem,
} from "./notifications-actions";
import styles from "./admin-shell.module.css";

const READ_AT_KEY = "forma_admin_notifications_read_at";
const POLL_INTERVAL_MS = 20_000;

function readLastReadTimestamp(): number {
  try {
    const raw = window.localStorage.getItem(READ_AT_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLastReadTimestamp(value: number) {
  try {
    window.localStorage.setItem(READ_AT_KEY, String(value));
  } catch {
    // Ignore storage quota/access errors
  }
}

function formatRelativeTime(iso: string): string {
  const timestamp = new Date(iso).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function NotificationIcon({ type }: { type: AdminNotificationItem["type"] }) {
  if (type === "order") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M4.25 6.5h11.5l-1 10.25H5.25L4.25 6.5Z" />
        <path d="M7.25 6.5V5.25a2.75 2.75 0 0 1 5.5 0V6.5" />
      </svg>
    );
  }
  if (type === "inquiry") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3.5 5.25A1.75 1.75 0 0 1 5.25 3.5h9.5a1.75 1.75 0 0 1 1.75 1.75v6.5a1.75 1.75 0 0 1-1.75 1.75H8l-4.5 3V5.25Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.75" y="4.5" width="14.5" height="11" rx="1.5" />
      <path d="m3.5 5.5 6.5 5 6.5-5" />
    </svg>
  );
}

export function AdminNotifications() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AdminNotificationItem[]>([]);
  const [lastReadAt, setLastReadAt] = useState<number>(0);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<AdminNotificationItem | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const seenIdsRef = useRef<Set<string> | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchUpdates() {
      try {
        const res = await getAdminNotificationsAction();
        if (!active) return;

        setLastReadAt(readLastReadTimestamp());
        const nextItems = res.items;
        if (seenIdsRef.current === null) {
          seenIdsRef.current = new Set(nextItems.map((i) => i.id));
        } else {
          const brandNew = nextItems.find(
            (item) => !seenIdsRef.current!.has(item.id),
          );
          for (const item of nextItems) {
            seenIdsRef.current.add(item.id);
          }
          if (brandNew) {
            setToast(brandNew);
            if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
            toastTimerRef.current = window.setTimeout(() => {
              setToast(null);
            }, 6000);
          }
        }

        setItems(nextItems);
        setLoaded(true);
      } catch {
        // Silently skip transient polling errors
      }
    }

    void fetchUpdates();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchUpdates();
      }
    }, POLL_INTERVAL_MS);

    function handleFocus() {
      void fetchUpdates();
    }

    window.addEventListener("focus", handleFocus);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const unreadCount = items.filter((item) => {
    const ts = new Date(item.createdAt).getTime();
    return Number.isFinite(ts) && ts > lastReadAt;
  }).length;

  function markAllRead() {
    const now = Date.now();
    setLastReadAt(now);
    writeLastReadTimestamp(now);
  }

  return (
    <>
      <div className={styles.notifMenu} ref={containerRef}>
        <button
          type="button"
          className={`${styles.notifTrigger} ${open ? styles.notifTriggerOpen : ""}`}
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          title="Notifications"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {unreadCount > 0 ? (
            <span className={styles.notifBadge} aria-hidden="true">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </button>

        {open ? (
          <div
            className={styles.notifDropdown}
            role="menu"
            aria-label="Recent activity notifications"
          >
            <div className={styles.notifHeader}>
              <div>
                <p className={styles.notifHeaderTitle}>Notifications</p>
                <p className={styles.notifHeaderMeta}>
                  {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                </p>
              </div>
              {unreadCount > 0 ? (
                <button
                  type="button"
                  className={styles.notifMarkRead}
                  onClick={markAllRead}
                >
                  Mark all read
                </button>
              ) : null}
            </div>

            {!loaded ? (
              <p className={styles.notifEmpty}>Loading recent activity…</p>
            ) : items.length === 0 ? (
              <p className={styles.notifEmpty}>
                No recent orders, inquiries, or subscribers yet.
              </p>
            ) : (
              <ul className={styles.notifList}>
                {items.map((item) => {
                  const ts = new Date(item.createdAt).getTime();
                  const isUnread = Number.isFinite(ts) && ts > lastReadAt;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        role="menuitem"
                        className={`${styles.notifItem} ${isUnread ? styles.notifItemUnread : ""}`}
                        onClick={() => {
                          setOpen(false);
                          markAllRead();
                        }}
                      >
                        <span
                          className={`${styles.notifIconWrap} ${
                            item.type === "order"
                              ? styles.notifIconOrder
                              : item.type === "inquiry"
                                ? styles.notifIconInquiry
                                : styles.notifIconSub
                          }`}
                        >
                          <NotificationIcon type={item.type} />
                        </span>
                        <span className={styles.notifBody}>
                          <span className={styles.notifTitleRow}>
                            <span className={styles.notifTitle}>{item.title}</span>
                            {isUnread ? (
                              <span
                                className={styles.notifUnreadDot}
                                aria-label="Unread"
                              />
                            ) : null}
                          </span>
                          <span className={styles.notifSubtitle}>
                            {item.subtitle}
                          </span>
                          <span className={styles.notifTime}>
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}
      </div>

      {toast ? (
        <div className={styles.notifToast} role="status" aria-live="polite">
          <div className={styles.notifToastText}>
            <p className={styles.notifToastTitle}>{toast.title}</p>
            <p className={styles.notifToastSub}>{toast.subtitle}</p>
          </div>
          <Link
            href={toast.href}
            className={styles.notifToastLink}
            onClick={() => {
              setToast(null);
              markAllRead();
            }}
          >
            View
          </Link>
          <button
            type="button"
            className={styles.notifToastClose}
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            ×
          </button>
        </div>
      ) : null}
    </>
  );
}
