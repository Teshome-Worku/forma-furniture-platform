"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ConfirmModal } from "@/components/confirm-modal";
import ui from "../admin-ui.module.css";
import { deleteSubscriberAction } from "./subscribers-actions";

export type AdminSubscriber = {
  id: string;
  email: string;
  source: string;
  createdAt: string;
};

type SubscribersManagerProps = {
  subscribers: AdminSubscriber[];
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

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function SubscribersManager({ subscribers }: SubscribersManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminSubscriber | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter(
      (sub) =>
        sub.email.toLowerCase().includes(q) ||
        sub.source.toLowerCase().includes(q),
    );
  }, [subscribers, search]);

  async function handleCopyEmails() {
    if (filtered.length === 0) return;
    const list = filtered.map((s) => s.email).join(", ");
    try {
      await navigator.clipboard.writeText(list);
      setFeedback({
        type: "ok",
        text: `Copied ${filtered.length} ${
          filtered.length === 1 ? "email" : "emails"
        } to clipboard.`,
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Could not access clipboard. Try exporting CSV instead.",
      });
    }
  }

  function handleExportCsv() {
    if (filtered.length === 0) return;
    const header = "email,source,subscribed_at";
    const rows = filtered.map((s) =>
      [
        escapeCsvCell(s.email),
        escapeCsvCell(s.source),
        escapeCsvCell(s.createdAt),
      ].join(","),
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `forma-newsletter-subscribers-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedback({
      type: "ok",
      text: `Exported ${filtered.length} ${
        filtered.length === 1 ? "subscriber" : "subscribers"
      } to CSV.`,
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteSubscriberAction(targetId);
      setDeleteTarget(null);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error || "Delete failed." });
      } else {
        setFeedback({ type: "ok", text: res.message || "Subscriber removed." });
      }
      router.refresh();
    });
  }

  return (
    <div className={ui.stack}>
      {feedback ? (
        <div
          className={feedback.type === "err" ? ui.alertBanner : ui.successBanner}
          role={feedback.type === "err" ? "alert" : "status"}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle}>
              All subscribers ({subscribers.length})
            </h2>
            <p className={ui.productMeta}>
              Showing {filtered.length} of {subscribers.length} captured emails
            </p>
          </div>
          <div className={ui.headerActions}>
            <button
              type="button"
              className={ui.secondaryBtn}
              disabled={filtered.length === 0}
              onClick={() => void handleCopyEmails()}
            >
              Copy emails
            </button>
            <button
              type="button"
              className={ui.primaryBtn}
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className={ui.toolbar}>
          <input
            type="search"
            className={ui.searchInput}
            placeholder="Search by email or source…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search subscribers"
          />
        </div>

        {subscribers.length === 0 ? (
          <p className={ui.emptyState}>
            No subscribers yet. Emails entered in the storefront footer will
            appear here automatically.
          </p>
        ) : filtered.length === 0 ? (
          <p className={ui.emptyState}>No subscribers match your search.</p>
        ) : (
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Source</th>
                  <th>Subscribed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <strong>{sub.email}</strong>
                    </td>
                    <td>
                      <span className={`${ui.pill} ${ui.pillGreen}`}>
                        {sub.source}
                      </span>
                    </td>
                    <td className={ui.tabular}>{formatDate(sub.createdAt)}</td>
                    <td>
                      <div className={ui.rowActions}>
                        <button
                          type="button"
                          disabled={isPending}
                          className={`${ui.smallBtn} ${ui.smallDanger}`}
                          onClick={() => setDeleteTarget(sub)}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove subscriber?"
        itemName={deleteTarget?.email}
        description="This permanently removes the email address from your newsletter list. This action cannot be undone."
        confirmLabel="Remove"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
