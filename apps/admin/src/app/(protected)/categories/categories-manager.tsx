"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/(protected)/catalog-actions";
import { ConfirmModal } from "@/components/confirm-modal";
import type { AdminCategory } from "@/lib/catalog-types";
import ui from "../admin-ui.module.css";

type CategoriesManagerProps = {
  categories: AdminCategory[];
};

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [newOrder, setNewOrder] = useState(String(categories.length + 1));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editOrder, setEditOrder] = useState("0");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createCategoryAction(newName, Number(newOrder));
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error || "Could not create category." });
      } else {
        setNewName("");
        setNewOrder(String(categories.length + 2));
        setFeedback({ type: "ok", text: res.message || "Category created." });
        router.refresh();
      }
    });
  }

  function handleUpdate(id: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateCategoryAction(id, editName, Number(editOrder));
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error || "Could not update category." });
      } else {
        setEditingId(null);
        setFeedback({ type: "ok", text: res.message || "Category updated." });
        router.refresh();
      }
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

      <form className={ui.card} onSubmit={handleCreate}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Add category</h2>
        </div>
        <div className={ui.toolbar} style={{ marginBottom: 0 }}>
          <input
            className={ui.searchInput}
            required
            placeholder="e.g. Outdoor Seating"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            aria-label="New category name"
          />
          <input
            className={ui.input}
            type="number"
            style={{ width: "6.5rem" }}
            value={newOrder}
            onChange={(e) => setNewOrder(e.target.value)}
            aria-label="Sort order"
          />
          <button type="submit" className={ui.primaryBtn} disabled={isPending}>
            + Add category
          </button>
        </div>
      </form>

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>All categories ({categories.length})</h2>
        </div>

        {categories.length === 0 ? (
          <p className={ui.emptyState}>No categories found.</p>
        ) : (
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Sort order</th>
                  <th>Products</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => {
                  const isEditing = editingId === cat.id;
                  return (
                    <tr key={cat.id}>
                      <td>
                        {isEditing ? (
                          <input
                            className={ui.input}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                          />
                        ) : (
                          <strong>{cat.name}</strong>
                        )}
                      </td>
                      <td className={ui.productMeta}>{cat.slug}</td>
                      <td className={ui.tabular}>
                        {isEditing ? (
                          <input
                            className={ui.input}
                            type="number"
                            style={{ width: "5.5rem" }}
                            value={editOrder}
                            onChange={(e) => setEditOrder(e.target.value)}
                          />
                        ) : (
                          cat.sortOrder
                        )}
                      </td>
                      <td className={ui.tabular}>{cat.productCount}</td>
                      <td>
                        <div className={ui.rowActions}>
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className={ui.smallBtn}
                                disabled={isPending}
                                onClick={() => handleUpdate(cat.id)}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                className={ui.smallBtn}
                                onClick={() => setEditingId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className={ui.smallBtn}
                                onClick={() => {
                                  setEditingId(cat.id);
                                  setEditName(cat.name);
                                  setEditOrder(String(cat.sortOrder));
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={isPending || cat.productCount > 0}
                                title={
                                  cat.productCount > 0
                                    ? "Move or delete products in this category first"
                                    : undefined
                                }
                                className={`${ui.smallBtn} ${ui.smallDanger}`}
                                onClick={() => setDeleteTarget(cat)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete category?"
        itemName={deleteTarget?.name}
        description="This permanently removes the category from the catalog. This action cannot be undone."
        confirmLabel="Delete category"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const targetId = deleteTarget.id;
          startTransition(async () => {
            const res = await deleteCategoryAction(targetId);
            setDeleteTarget(null);
            if (!res.ok) {
              setFeedback({
                type: "err",
                text: res.error || "Delete failed.",
              });
            } else {
              setFeedback({
                type: "ok",
                text: res.message || "Category deleted.",
              });
            }
            router.refresh();
          });
        }}
      />
    </div>
  );
}
