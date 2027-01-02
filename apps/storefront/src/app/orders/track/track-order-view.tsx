"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ToastMessage } from "@/components/toast-message";
import { formatCatalogPrice } from "@/data/products";
import styles from "./track.module.css";

type TrackedOrderItem = {
  productName: string;
  productSlug: string;
  sku: string;
  finishColor: string;
  unitPriceEtb: number;
  quantity: number;
  lineTotalEtb: number;
};

type TrackedOrder = {
  orderNumber: string;
  status: "Pending" | "Confirmed" | "In Delivery" | "Completed" | "Cancelled";
  deliveryCity: string;
  subtotalEtb: number;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
  items: TrackedOrderItem[];
};

const STEPS: Array<{
  key: TrackedOrder["status"];
  label: string;
  description: string;
}> = [
  { key: "Pending", label: "Order received", description: "Awaiting showroom review" },
  { key: "Confirmed", label: "Confirmed", description: "Pieces reserved & scheduled" },
  { key: "In Delivery", label: "In delivery", description: "On the way to your address" },
  { key: "Completed", label: "Completed", description: "Delivered to your space" },
];

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function TrackOrderView({ initialOrderNumber = "" }: { initialOrderNumber?: string }) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const fetchOrderStatus = useCallback(
    async (targetOrderNumber: string, targetEmail: string, isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
        setOrder(null);
      }
      setError(null);

      try {
        const response = await fetch("/api/orders/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber: targetOrderNumber, email: targetEmail }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          ok?: boolean;
          order?: TrackedOrder;
          error?: string;
        };

        if (!response.ok || !payload.ok || !payload.order) {
          if (!isRefresh) {
            setError(payload.error || "No matching order found. Double-check your details.");
          }
          return;
        }

        setOrder(payload.order);
        setLastCheckedAt(
          new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
      } catch {
        if (!isRefresh) {
          setError("Network error while looking up your order. Please try again.");
        }
      } finally {
        if (isRefresh) {
          setRefreshing(false);
        } else {
          setLoading(false);
        }
      }
    },
    [],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await fetchOrderStatus(orderNumber, email, false);
  }

  // Auto-refresh live status every 25 seconds while order is active and tab is visible
  useEffect(() => {
    if (!order || order.status === "Completed" || order.status === "Cancelled") {
      return;
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchOrderStatus(order.orderNumber, email, true);
      }
    }, 25_000);
    return () => window.clearInterval(timer);
  }, [order, email, fetchOrderStatus]);

  const activeStepIndex = order
    ? STEPS.findIndex((step) => step.key === order.status)
    : -1;

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Order status</p>
        <h1 className={styles.heading}>Track your order</h1>
        <p className={styles.subtitle}>
          Enter your ZED Furniture order number and the email address used at checkout
          to check live fulfillment progress.
        </p>
      </header>

      <section className={styles.formCard} aria-label="Order lookup form">
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="track-order-number">
              Order number
            </label>
            <input
              id="track-order-number"
              className={styles.input}
              type="text"
              placeholder="FRM-20270101-57EF"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="track-email">
              Email address
            </label>
            <input
              id="track-email"
              className={styles.input}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Checking…" : "Track order"}
          </button>
        </form>

        {error ? (
          <ToastMessage
            type="err"
            text={error}
            onDismiss={() => setError(null)}
          />
        ) : null}
      </section>

      {order ? (
        <section className={styles.resultCard} aria-live="polite">
          <div className={styles.resultHeader}>
            <div>
              <h2 className={styles.orderCode}>{order.orderNumber}</h2>
              <p className={styles.orderMeta}>
                Placed {formatDate(order.createdAt)} · Delivery to{" "}
                {order.deliveryCity} · {order.itemCount}{" "}
                {order.itemCount === 1 ? "piece" : "pieces"}
                {lastCheckedAt ? ` · Updated ${lastCheckedAt}` : ""}
              </p>
            </div>
            <div className={styles.statusActions}>
              <button
                type="button"
                className={styles.refreshBtn}
                disabled={refreshing}
                onClick={() => void fetchOrderStatus(order.orderNumber, email, true)}
              >
                {refreshing ? "Refreshing…" : "Refresh status"}
              </button>
              <span
                className={`${styles.statusPill} ${
                  order.status === "Cancelled"
                    ? styles.pillCancelled
                    : order.status === "Pending"
                      ? styles.pillPending
                      : styles.pillActive
                }`}
              >
                {order.status}
              </span>
            </div>
          </div>

          {order.status === "Cancelled" ? (
            <div className={styles.cancelledBanner}>
              This order has been cancelled. If you have questions, please reach
              out through our{" "}
              <Link href="/contact" style={{ color: "inherit", fontWeight: 600 }}>
                contact page
              </Link>
              .
            </div>
          ) : (
            <ol className={styles.timeline} aria-label="Order progress">
              {STEPS.map((step, index) => {
                const isDone = activeStepIndex >= index;
                return (
                  <li
                    key={step.key}
                    className={`${styles.step} ${isDone ? styles.stepDone : ""}`}
                    aria-current={activeStepIndex === index ? "step" : undefined}
                  >
                    <span className={styles.stepDot} aria-hidden="true">
                      {isDone ? "✓" : index + 1}
                    </span>
                    <p className={styles.stepTitle}>{step.label}</p>
                    <p className={styles.stepDesc}>{step.description}</p>
                  </li>
                );
              })}
            </ol>
          )}

          <h3 className={styles.itemsHeading}>Items in this order</h3>
          <ul className={styles.itemList}>
            {order.items.map((item, idx) => (
              <li key={`${item.sku}-${idx}`} className={styles.itemRow}>
                <div>
                  <Link
                    href={`/shop/${item.productSlug}`}
                    className={styles.itemName}
                  >
                    {item.productName}
                  </Link>
                  <p className={styles.itemMeta}>
                    {item.finishColor} · Qty {item.quantity} · SKU {item.sku}
                  </p>
                </div>
                <p className={styles.itemPrice}>
                  {formatCatalogPrice(item.lineTotalEtb)}
                </p>
              </li>
            ))}
          </ul>

          <div className={styles.totalBar}>
            <span className={styles.totalLabel}>Order total</span>
            <span className={styles.totalValue}>
              {formatCatalogPrice(order.subtotalEtb)}
            </span>
          </div>
        </section>
      ) : null}
    </main>
  );
}
