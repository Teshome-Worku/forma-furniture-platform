"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ConfirmModal } from "@/components/confirm-modal";
import { FeedbackBanner } from "@/components/feedback-banner";
import modalStyles from "@/components/admin-modal.module.css";
import ui from "../admin-ui.module.css";
import {
  deleteInquiryAction,
  updateInquiryStatusAction,
  type InquiryStatus,
} from "./inquiries-actions";

export type AdminInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
};

const PAGE_SIZE = 10;
const STATUSES: InquiryStatus[] = ["New", "Replied", "Archived"];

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

export function InquiriesManager({ inquiries }: { inquiries: AdminInquiry[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewInquiry, setViewInquiry] = useState<AdminInquiry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminInquiry | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q) {
        const hay =
          `${item.name} ${item.email} ${item.phone} ${item.topic} ${item.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [inquiries, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const showingStart = filtered.length === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(startIndex + PAGE_SIZE, filtered.length);
  const hasFilters = search.trim().length > 0 || statusFilter !== "all";

  const stats = useMemo(
    () => ({
      total: inquiries.length,
      fresh: inquiries.filter((i) => i.status === "New").length,
      replied: inquiries.filter((i) => i.status === "Replied").length,
      archived: inquiries.filter((i) => i.status === "Archived").length,
    }),
    [inquiries],
  );

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  function handleStatusChange(id: string, status: InquiryStatus) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateInquiryStatusAction(id, status);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error || "Update failed." });
      } else {
        setFeedback({ type: "ok", text: res.message || "Updated." });
      }
      router.refresh();
    });
  }

  return (
    <>
      <div className={ui.statsGrid}>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>Total inquiries</p>
          <p className={ui.statValue}>{stats.total}</p>
          <p className={ui.statMeta}>All contact messages</p>
        </article>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>New</p>
          <p className={ui.statValue}>{stats.fresh}</p>
          <p className={ui.statMeta}>Awaiting reply</p>
        </article>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>Replied</p>
          <p className={ui.statValue}>{stats.replied}</p>
          <p className={ui.statMeta}>Followed up</p>
        </article>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>Archived</p>
          <p className={ui.statValue}>{stats.archived}</p>
          <p className={ui.statMeta}>Closed threads</p>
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
            placeholder="Search name, email, subject, message…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Search inquiries"
          />

          <select
            className={ui.select}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | InquiryStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter inquiries by status"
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
              {inquiries.length === 0
                ? "No inquiries yet. Messages submitted from /contact will appear here."
                : "No inquiries match your current filter."}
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
                    <th>Sender</th>
                    <th>Subject</th>
                    <th>Preview</th>
                    <th>Status</th>
                    <th>Received</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <p className={ui.productName} style={{ margin: 0 }}>
                          {item.name}
                        </p>
                        <p className={ui.productMeta}>
                          {item.email}
                          {item.phone ? ` · ${item.phone}` : ""}
                        </p>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>{item.topic}</td>
                      <td
                        style={{
                          maxWidth: "18rem",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.message}
                      </td>
                      <td>
                        <select
                          className={ui.select}
                          style={{
                            minHeight: "2rem",
                            padding: "0.2rem 0.5rem",
                            fontSize: "0.75rem",
                          }}
                          value={item.status}
                          disabled={isPending}
                          aria-label={`Status for inquiry from ${item.name}`}
                          onChange={(e) =>
                            handleStatusChange(
                              item.id,
                              e.target.value as InquiryStatus,
                            )
                          }
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ whiteSpace: "nowrap", fontSize: "0.78rem" }}>
                        {formatDate(item.createdAt)}
                      </td>
                      <td>
                        <div className={ui.rowActions}>
                          <button
                            type="button"
                            className={ui.smallBtn}
                            onClick={() => setViewInquiry(item)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            className={`${ui.smallBtn} ${ui.smallDanger}`}
                            onClick={() => setDeleteTarget(item)}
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
                {filtered.length === 1 ? "inquiry" : "inquiries"}
              </p>

              {totalPages > 1 ? (
                <nav
                  aria-label="Inquiries pagination"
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

      {viewInquiry ? (
        <div
          className={modalStyles.backdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-detail-title"
          onClick={() => setViewInquiry(null)}
        >
          <div
            className={`${modalStyles.dialog} ${modalStyles.dialogWide}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={modalStyles.header}>
              <div>
                <p className={modalStyles.eyebrow}>{viewInquiry.topic}</p>
                <h2 className={modalStyles.title} id="inquiry-detail-title">
                  {viewInquiry.name}
                </h2>
              </div>
              <button
                type="button"
                className={modalStyles.closeBtn}
                aria-label="Close inquiry"
                onClick={() => setViewInquiry(null)}
              >
                ×
              </button>
            </div>

            <div className={modalStyles.body} style={{ display: "grid", gap: "1rem" }}>
              <div className={ui.formGrid}>
                <div>
                  <p className={ui.statLabel}>Email</p>
                  <p style={{ margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
                    {viewInquiry.email}
                  </p>
                </div>
                <div>
                  <p className={ui.statLabel}>Phone</p>
                  <p style={{ margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
                    {viewInquiry.phone || "—"}
                  </p>
                </div>
              </div>

              <div>
                <p className={ui.statLabel}>Message</p>
                <p
                  style={{
                    margin: "0.45rem 0 0",
                    padding: "0.95rem 1.05rem",
                    borderRadius: "0.55rem",
                    background: "#fff",
                    border:
                      "1px solid color-mix(in srgb, var(--forma-border-subtle) 85%, transparent)",
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.65,
                    fontSize: "0.9rem",
                  }}
                >
                  {viewInquiry.message}
                </p>
              </div>
            </div>

            <div className={modalStyles.footer}>
              <a
                className={modalStyles.confirmBtn}
                style={{ textDecoration: "none" }}
                href={`mailto:${viewInquiry.email}?subject=${encodeURIComponent(`Re: ${viewInquiry.topic} — ZED Furniture`)}`}
              >
                Reply via email
              </a>
              <button
                type="button"
                className={modalStyles.cancelBtn}
                onClick={() => setViewInquiry(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete inquiry?"
        itemName={deleteTarget?.name}
        description="This permanently removes the contact message from your workspace."
        confirmLabel="Delete inquiry"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const id = deleteTarget.id;
          setFeedback(null);
          startTransition(async () => {
            const res = await deleteInquiryAction(id);
            setDeleteTarget(null);
            if (!res.ok) {
              setFeedback({ type: "err", text: res.error || "Delete failed." });
            } else {
              setFeedback({ type: "ok", text: res.message || "Deleted." });
            }
            router.refresh();
          });
        }}
      />
    </>
  );
}
