"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import {
  deleteCollectionAction,
  saveCollectionAction,
  toggleCollectionPublishedAction,
} from "@/app/(protected)/catalog-actions";
import modalStyles from "@/components/admin-modal.module.css";
import { ConfirmModal } from "@/components/confirm-modal";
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
  const [isUploading, setIsUploading] = useState(false);
  const [editing, setEditing] = useState<typeof EMPTY_FORM | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCollection | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!editing) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) setEditing(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editing, isPending]);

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
                          onClick={() => setDeleteTarget(col)}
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

      {editing ? (
        <div
          className={modalStyles.backdrop}
          role="presentation"
          onClick={() => {
            if (!isPending) setEditing(null);
          }}
        >
          <div
            className={`${modalStyles.dialog} ${modalStyles.dialogWide}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="collection-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={modalStyles.header}>
              <div>
                <p className={modalStyles.eyebrow}>
                  {editing.id ? "Edit collection" : "New collection"}
                </p>
                <h2 className={modalStyles.title} id="collection-modal-title">
                  {editing.id ? editing.name : "Add room collection"}
                </h2>
              </div>
              <button
                type="button"
                className={modalStyles.closeBtn}
                disabled={isPending}
                onClick={() => setEditing(null)}
                aria-label="Close dialog"
              >
                ×
              </button>
            </div>

            <form id="collection-editor-form" className={modalStyles.body} onSubmit={handleSave}>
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

                <div className={`${ui.formField} ${ui.formFieldFull}`}>
                  <span className={ui.fieldLabel}>Collection cover image *</span>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "3.6rem minmax(0, 1fr) auto",
                      gap: "0.65rem",
                      alignItems: "center",
                    }}
                  >
                    {editing.imageUrl.trim() ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className={ui.thumb}
                        src={resolveAdminImageUrl(editing.imageUrl.trim())}
                        alt={editing.imageAlt || "Collection preview"}
                      />
                    ) : (
                      <div className={ui.thumb} />
                    )}
                    <input
                      className={ui.input}
                      required
                      placeholder="Upload an image or paste /images/collections/..."
                      value={editing.imageUrl}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, imageUrl: e.target.value } : null,
                        )
                      }
                    />
                    <label
                      className={ui.secondaryBtn}
                      style={{ cursor: isUploading ? "wait" : "pointer" }}
                    >
                      {isUploading ? "Uploading…" : "Upload"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        hidden
                        disabled={isUploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          setFeedback(null);
                          setIsUploading(true);
                          try {
                            const formData = new FormData();
                            formData.append("file", file);
                            formData.append("folder", "collections");
                            const res = await fetch("/api/upload", {
                              method: "POST",
                              body: formData,
                            });
                            const data = (await res.json().catch(() => ({}))) as {
                              url?: string;
                              error?: string;
                            };
                            if (!res.ok || !data.url) {
                              throw new Error(data.error || "Upload failed.");
                            }
                            setEditing((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    imageUrl: data.url!,
                                    imageAlt: prev.imageAlt.trim() || prev.name,
                                  }
                                : null,
                            );
                          } catch (err) {
                            setFeedback({
                              type: "err",
                              text: err instanceof Error ? err.message : "Upload failed.",
                            });
                          } finally {
                            setIsUploading(false);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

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
            </form>

            <div className={modalStyles.footer}>
              <button
                type="button"
                className={modalStyles.cancelBtn}
                disabled={isPending}
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                form="collection-editor-form"
                className={modalStyles.confirmBtn}
                disabled={isPending}
              >
                {isPending ? "Saving…" : "Save collection"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete collection?"
        itemName={deleteTarget?.name}
        description="Products currently linked to this collection will remain in the catalog, but the room collection page itself will be removed."
        confirmLabel="Delete collection"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const targetId = deleteTarget.id;
          startTransition(async () => {
            const res = await deleteCollectionAction(targetId);
            setDeleteTarget(null);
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
        }}
      />
    </div>
  );
}
