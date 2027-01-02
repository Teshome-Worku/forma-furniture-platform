"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ConfirmModal } from "@/components/confirm-modal";
import { FeedbackBanner } from "@/components/feedback-banner";
import modalStyles from "@/components/admin-modal.module.css";
import { formatEtb } from "@/lib/catalog-types";
import ui from "../admin-ui.module.css";
import {
  deleteOrderAction,
  updateOrderStatusAction,
  type OrderStatus,
} from "./orders-actions";

export type AdminOrderItem = {
  id: string;
  productName: string;
  productSlug: string;
  sku: string;
  finishColor: string;
  unitPriceEtb: number;
  quantity: number;
  lineTotalEtb: number;
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryCity: string;
  deliveryAddress: string;
  notes: string;
  status: OrderStatus;
  subtotalEtb: number;
  itemCount: number;
  createdAt: string;
  items: AdminOrderItem[];
};

const PAGE_SIZE = 10;
const STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "In Delivery",
  "Completed",
  "Cancelled",
];

const NEXT_STATUS_OPTIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["In Delivery", "Cancelled"],
  "In Delivery": ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OrdersManager({ orders }: { orders: AdminOrder[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewOrder, setViewOrder] = useState<AdminOrder | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminOrder | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (q) {
        const hay =
          `${order.orderNumber} ${order.customerName} ${order.customerEmail} ${order.customerPhone} ${order.deliveryCity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const showingStart = filtered.length === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(startIndex + PAGE_SIZE, filtered.length);
  const hasFilters = search.trim().length > 0 || statusFilter !== "all";

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === "Pending").length;
    const active = orders.filter(
      (o) => o.status === "Confirmed" || o.status === "In Delivery",
    ).length;
    const revenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.subtotalEtb, 0);
    return { total: orders.length, pending, active, revenue };
  }, [orders]);

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, nextStatus);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error || "Failed to update status." });
      } else {
        setFeedback({ type: "ok", text: res.message || "Status updated." });
      }
      router.refresh();
    });
  }

  return (
    <>
      <div className={ui.statsGrid}>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>Total orders</p>
          <p className={ui.statValue}>{stats.total}</p>
          <p className={ui.statMeta}>All submitted requests</p>
        </article>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>Pending review</p>
          <p className={ui.statValue}>{stats.pending}</p>
          <p className={ui.statMeta}>Awaiting confirmation</p>
        </article>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>In progress</p>
          <p className={ui.statValue}>{stats.active}</p>
          <p className={ui.statMeta}>Confirmed or in delivery</p>
        </article>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>Order value</p>
          <p className={ui.statValue} style={{ fontSize: "1.8rem" }}>
            {formatEtb(stats.revenue)}
          </p>
          <p className={ui.statMeta}>Excludes cancelled orders</p>
        </article>
      </div>

      <div className={ui.card}>
        {feedback ? (
          <FeedbackBanner
            type={feedback.type}
            text={feedback.text}
            onDismiss={() => setFeedback(null)}
          />
        ) : null}

        <div className={ui.toolbar}>
          <input
            type="search"
            className={ui.searchInput}
            placeholder="Search order #, customer, email, phone…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Search orders"
          />

          <select
            className={ui.select}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | OrderStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter orders by status"
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {hasFilters ? (
            <button
              type="button"
              className={ui.secondaryBtn}
              onClick={clearFilters}
            >
              Reset filters
            </button>
          ) : null}
        </div>

        {filtered.length === 0 ? (
          <div
            style={{
              display: "grid",
              justifyItems: "center",
              gap: "0.85rem",
              padding: "2.25rem 1rem",
            }}
          >
            <p className={ui.emptyState} style={{ margin: 0, padding: 0 }}>
              {orders.length === 0
                ? "No orders yet. Customer requests placed on the storefront checkout will appear here."
                : "No orders match your current filter."}
            </p>
            {hasFilters ? (
              <button
                type="button"
                className={ui.secondaryBtn}
                onClick={clearFilters}
              >
                Clear filters
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Pieces</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Placed</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <p className={ui.productName} style={{ margin: 0 }}>
                          {order.orderNumber}
                        </p>
                        <p className={ui.productMeta}>{order.deliveryCity}</p>
                      </td>
                      <td>
                        <p className={ui.productName} style={{ margin: 0 }}>
                          {order.customerName}
                        </p>
                        <p className={ui.productMeta}>
                          {order.customerEmail} · {order.customerPhone}
                        </p>
                      </td>
                      <td className={ui.tabular}>{order.itemCount}</td>
                      <td className={ui.tabular}>{formatEtb(order.subtotalEtb)}</td>
                      <td>
                        {NEXT_STATUS_OPTIONS[order.status].length === 0 ? (
                          <span
                            className={`${ui.pill} ${
                              order.status === "Completed"
                                ? ui.pillGreen
                                : ui.pillMuted
                            }`}
                            title={`${order.status} is a final status`}
                          >
                            {order.status}
                          </span>
                        ) : (
                          <select
                            className={ui.select}
                            style={{
                              minHeight: "2rem",
                              padding: "0.2rem 0.5rem",
                              fontSize: "0.75rem",
                            }}
                            value={order.status}
                            disabled={isPending}
                            aria-label={`Status for order ${order.orderNumber}`}
                            onChange={(e) =>
                              handleStatusChange(
                                order.id,
                                e.target.value as OrderStatus,
                              )
                            }
                          >
                            <option value={order.status}>{order.status}</option>
                            {NEXT_STATUS_OPTIONS[order.status].map((next) => (
                              <option key={next} value={next}>
                                {next}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td style={{ whiteSpace: "nowrap", fontSize: "0.78rem" }}>
                        {formatDate(order.createdAt)}
                      </td>
                      <td>
                        <div className={ui.rowActions}>
                          <button
                            type="button"
                            className={ui.smallBtn}
                            onClick={() => setViewOrder(order)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            className={`${ui.smallBtn} ${ui.smallDanger}`}
                            onClick={() => setDeleteTarget(order)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                marginTop: "1.15rem",
                paddingTop: "1rem",
                borderTop:
                  "1px solid color-mix(in srgb, var(--forma-border-subtle) 80%, transparent)",
              }}
            >
              <p className={ui.productMeta} style={{ margin: 0 }}>
                Showing <strong>{showingStart}</strong>–<strong>{showingEnd}</strong>{" "}
                of <strong>{filtered.length}</strong>{" "}
                {filtered.length === 1 ? "order" : "orders"}
              </p>

              {totalPages > 1 ? (
                <nav
                  aria-label="Orders pagination"
                  style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}
                >
                  <button
                    type="button"
                    className={ui.smallBtn}
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage(safePage - 1)}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={ui.smallBtn}
                        aria-current={pageNum === safePage ? "page" : undefined}
                        onClick={() => setCurrentPage(pageNum)}
                        style={
                          pageNum === safePage
                            ? {
                                background: "var(--forma-color-forest-green)",
                                borderColor: "var(--forma-color-forest-green)",
                                color: "var(--forma-color-white)",
                              }
                            : undefined
                        }
                      >
                        {pageNum}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    className={ui.smallBtn}
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage(safePage + 1)}
                  >
                    Next
                  </button>
                </nav>
              ) : null}
            </div>
          </>
        )}
      </div>

      {viewOrder ? (
        <div
          className={modalStyles.backdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-title"
          onClick={() => setViewOrder(null)}
        >
          <div
            className={`${modalStyles.dialog} ${modalStyles.dialogWide}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={modalStyles.header}>
              <div>
                <p className={modalStyles.eyebrow}>Order details</p>
                <h2 className={modalStyles.title} id="order-detail-title">
                  {viewOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                className={modalStyles.closeBtn}
                aria-label="Close order details"
                onClick={() => setViewOrder(null)}
              >
                ×
              </button>
            </div>

            <div className={modalStyles.body} style={{ display: "grid", gap: "1.25rem" }}>
              <div className={ui.formGrid}>
                <div>
                  <p className={ui.statLabel}>Customer</p>
                  <p style={{ margin: "0.3rem 0 0", fontWeight: 600 }}>
                    {viewOrder.customerName}
                  </p>
                  <p className={ui.productMeta} style={{ marginTop: "0.15rem" }}>
                    {viewOrder.customerEmail}
                  </p>
                  <p className={ui.productMeta}>{viewOrder.customerPhone}</p>
                </div>
                <div>
                  <p className={ui.statLabel}>Delivery address</p>
                  <p style={{ margin: "0.3rem 0 0", fontWeight: 600 }}>
                    {viewOrder.deliveryCity}
                  </p>
                  <p className={ui.productMeta} style={{ marginTop: "0.15rem" }}>
                    {viewOrder.deliveryAddress}
                  </p>
                </div>
              </div>

              {viewOrder.notes ? (
                <div>
                  <p className={ui.statLabel}>Customer notes</p>
                  <p style={{ margin: "0.3rem 0 0", fontSize: "0.86rem" }}>
                    {viewOrder.notes}
                  </p>
                </div>
              ) : null}

              <div className={ui.tableWrap}>
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Finish</th>
                      <th>Qty</th>
                      <th>Unit price</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <p className={ui.productName} style={{ margin: 0 }}>
                            {item.productName}
                          </p>
                          <p className={ui.productMeta}>{item.sku}</p>
                        </td>
                        <td>{item.finishColor}</td>
                        <td className={ui.tabular}>{item.quantity}</td>
                        <td className={ui.tabular}>{formatEtb(item.unitPriceEtb)}</td>
                        <td className={ui.tabular}>{formatEtb(item.lineTotalEtb)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "0.75rem",
                  borderTop:
                    "1px solid color-mix(in srgb, var(--forma-border-subtle) 85%, transparent)",
                }}
              >
                <span className={ui.statLabel}>Subtotal</span>
                <strong style={{ fontSize: "1.15rem" }}>
                  {formatEtb(viewOrder.subtotalEtb)}
                </strong>
              </div>
            </div>

            <div className={modalStyles.footer}>
              <button
                type="button"
                className={modalStyles.cancelBtn}
                onClick={() => setViewOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete order?"
        itemName={deleteTarget?.orderNumber}
        description="This permanently removes the order record and all associated line items."
        confirmLabel="Delete order"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const id = deleteTarget.id;
          setFeedback(null);
          startTransition(async () => {
            const res = await deleteOrderAction(id);
            setDeleteTarget(null);
            if (!res.ok) {
              setFeedback({ type: "err", text: res.error || "Delete failed." });
            } else {
              setFeedback({ type: "ok", text: res.message || "Order deleted." });
            }
            router.refresh();
          });
        }}
      />
    </>
  );
}
