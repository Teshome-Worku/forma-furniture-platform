"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  deleteCollectionAction,
  saveCollectionAction,
  toggleCollectionPublishedAction,
} from "@/app/(protected)/catalog-actions";
import {
  resolveAdminImageUrl,
  slugify,
  type AdminCollection,
} from "@/lib/catalog-types";
import ui from "../admin-ui.module.css";

type CollectionsManagerProps = {
  collections: AdminCollection[];
};

const EMPTY_FORM = {
  id: undefined as string | undefined,
  name: "",
  slug: "",
  subtitle: "",
  description: "",
  editorialIntro: "",
  imageUrl: "",
  imageAlt: "",
  orientation: "landscape" as "landscape" | "portrait",
  sortOrder: 0,
  isPublished: true,
};

export function CollectionsManager({ collections }: CollectionsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<typeof EMPTY_FORM | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function startEdit(col: AdminCollection) {
    setFeedback(null);
    setEditing({
      id: col.id,
      name: col.name,
      slug: col.slug,
      subtitle: col.subtitle,
      description: col.description,
      editorialIntro: col.editorialIntro,
      imageUrl: col.imageUrl,
      imageAlt: col.imageAlt,
      orientation: col.orientation,
      sortOrder: col.sortOrder,
      isPublished: col.isPublished,
    });
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setFeedback(null);

    startTransition(async () => {
      const res = await saveCollectionAction({
        ...editing,
        slug: editing.slug || slugify(editing.name),
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error || "Could not save collection." });
      } else {
        setFeedback({ type: "ok", text: res.message || "Collection saved." });
        setEditing(null);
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

      {editing ? (
        <form className={ui.card} onSubmit={handleSave}>
          <div className={ui.cardHeader}>
            <h2 className={ui.cardTitle}>
              {editing.id ? `Edit ${editing.name}` : "New collection"}
            </h2>
            <button
              type="button"
              className={ui.secondaryBtn}
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </div>

          <div className={ui.formGrid}>
            <label className={ui.formField}>
              <span className={ui.fieldLabel}>Collection name *</span>
              <input
                className={ui.input}
                required
                value={editing.name}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          name: e.target.value,
                          slug: prev.id ? prev.slug : slugify(e.target.value),
                        }
                      : null,
                  )
                }
              />
            </label>

            <label className={ui.formField}>
              <span className={ui.fieldLabel}>Slug *</span>
              <input
                className={ui.input}
                required
                value={editing.slug}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, slug: e.target.value } : null))
                }
              />
            </label>

            <label className={ui.formField}>
              <span className={ui.fieldLabel}>Subtitle</span>
              <input
                className={ui.input}
                value={editing.subtitle}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, subtitle: e.target.value } : null))
                }
              />
            </label>

            <label className={ui.formField}>
              <span className={ui.fieldLabel}>Sort order</span>
              <input
                className={ui.input}
                type="number"
                value={editing.sortOrder}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, sortOrder: Number(e.target.value) } : null,
                  )
                }
              />
            </label>

            <label className={ui.formField}>
              <span className={ui.fieldLabel}>Image URL *</span>
              <input
                className={ui.input}
                required
                placeholder="/images/collections/living-room.jpg"
                value={editing.imageUrl}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, imageUrl: e.target.value } : null))
                }
              />
            </label>

            <label className={ui.formField}>
              <span className={ui.fieldLabel}>Image alt text</span>
              <input
                className={ui.input}
                value={editing.imageAlt}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, imageAlt: e.target.value } : null))
                }
              />
            </label>

            <label className={ui.formField}>
              <span className={ui.fieldLabel}>Orientation</span>
              <select
                className={ui.select}
                value={editing.orientation}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          orientation: e.target.value as "landscape" | "portrait",
                        }
                      : null,
                  )
                }
              >
                <option value="landscape">Landscape</option>
                <option value="portrait">Portrait</option>
              </select>
            </label>

            <div className={ui.checkboxRow} style={{ alignItems: "end", paddingBottom: "0.55rem" }}>
              <label className={ui.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={editing.isPublished}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, isPublished: e.target.checked } : null,
                    )
                  }
                />
                <span>Published</span>
              </label>
            </div>

            <label className={`${ui.formField} ${ui.formFieldFull}`}>
              <span className={ui.fieldLabel}>Short description</span>
              <textarea
                className={ui.textarea}
                value={editing.description}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, description: e.target.value } : null,
                  )
                }
              />
            </label>

            <label className={`${ui.formField} ${ui.formFieldFull}`}>
              <span className={ui.fieldLabel}>Editorial intro</span>
              <textarea
                className={ui.textarea}
                value={editing.editorialIntro}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, editorialIntro: e.target.value } : null,
                  )
                }
              />
            </label>
          </div>

          <div className={ui.headerActions} style={{ marginTop: "1.25rem" }}>
            <button type="submit" className={ui.primaryBtn} disabled={isPending}>
              {isPending ? "Saving…" : "Save collection"}
            </button>
          </div>
        </form>
      ) : null}

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Room collections</h2>
          <button
            type="button"
            className={ui.primaryBtn}
            onClick={() => {
              setFeedback(null);
              setEditing({ ...EMPTY_FORM, sortOrder: collections.length + 1 });
            }}
          >
            + Add collection
          </button>
        </div>

        {collections.length === 0 ? (
          <p className={ui.emptyState}>No collections found.</p>
        ) : (
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>Collection</th>
                  <th>Subtitle</th>
                  <th>Pieces</th>
                  <th>Order</th>
                  <th>Published</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {collections.map((col) => (
                  <tr key={col.id}>
                    <td>
                      <div className={ui.productCell}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className={ui.thumb}
                          src={resolveAdminImageUrl(col.imageUrl)}
                          alt={col.imageAlt}
                        />
                        <div>
                          <p className={ui.productName}>{col.name}</p>
                          <p className={ui.productMeta}>/collections/{col.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td>{col.subtitle}</td>
                    <td className={ui.tabular}>{col.productCount}</td>
                    <td className={ui.tabular}>{col.sortOrder}</td>
                    <td>
                      <button
                        type="button"
                        disabled={isPending}
                        className={`${ui.toggleBtn} ${
                          col.isPublished ? ui.toggleOn : ui.toggleOff
                        }`}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await toggleCollectionPublishedAction(
                              col.id,
                              !col.isPublished,
                            );
                            if (!res.ok) {
                              setFeedback({
                                type: "err",
                                text: res.error || "Update failed.",
                              });
                            }
                            router.refresh();
                          })
                        }
                      >
                        {col.isPublished ? "Published" : "Hidden"}
                      </button>
                    </td>
                    <td>
                      <div className={ui.rowActions}>
                        <button
                          type="button"
                          className={ui.smallBtn}
                          onClick={() => startEdit(col)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          className={`${ui.smallBtn} ${ui.smallDanger}`}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete "${col.name}"? Products linked to it will stay in the catalog.`,
                              )
                            ) {
                              startTransition(async () => {
                                const res = await deleteCollectionAction(col.id);
                                if (!res.ok) {
                                  setFeedback({
                                    type: "err",
                                    text: res.error || "Delete failed.",
                                  });
                                } else {
                                  setFeedback({
                                    type: "ok",
                                    text: res.message || "Collection deleted.",
                                  });
                                }
                                router.refresh();
                              });
                            }
                          }}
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
        )}
      </div>
    </div>
  );
}
