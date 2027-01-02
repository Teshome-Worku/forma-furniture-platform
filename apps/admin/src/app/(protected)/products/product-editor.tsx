"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import {
  deleteProductAction,
  saveProductAction,
} from "@/app/(protected)/catalog-actions";
import { ConfirmModal } from "@/components/confirm-modal";
import { FeedbackBanner } from "@/components/feedback-banner";
import {
  resolveAdminImageUrl,
  slugify,
  type AdminCategory,
  type AdminCollection,
  type AdminProductDetail,
  type AvailabilityStatus,
} from "@/lib/catalog-types";
import ui from "../admin-ui.module.css";

type ProductEditorProps = {
  initialProduct?: AdminProductDetail;
  categories: AdminCategory[];
  collections: AdminCollection[];
  savedBanner?: boolean;
  defaultReleasedOrder?: number;
};

type EditableImage = { url: string; alt: string; isPrimary: boolean };
type EditableFinish = { name: string; swatchHex: string; isDefault: boolean };

async function uploadCatalogImage(file: File, folder: "products" | "collections") {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });
  const payload = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };
  if (!response.ok || !payload.url) {
    throw new Error(payload.error || "Image upload failed.");
  }
  return payload.url;
}

export function ProductEditor({
  initialProduct,
  categories,
  collections,
  savedBanner = false,
  defaultReleasedOrder = 100,
}: ProductEditorProps) {
  const router = useRouter();
  const multiUploadRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(
    savedBanner ? "Product created successfully." : null,
  );
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProduct));
  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId ?? categories[0]?.id ?? "",
  );
  const [priceEtb, setPriceEtb] = useState(
    initialProduct ? String(initialProduct.priceEtb) : "",
  );
  const [originalPriceEtb, setOriginalPriceEtb] = useState(
    initialProduct?.originalPriceEtb != null
      ? String(initialProduct.originalPriceEtb)
      : "",
  );
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    initialProduct?.availability ?? "In Stock",
  );
  const [material, setMaterial] = useState(initialProduct?.material ?? "");
  const [finishSummary, setFinishSummary] = useState(
    initialProduct?.finishSummary ?? "",
  );
  const [dimensions, setDimensions] = useState(initialProduct?.dimensions ?? "");
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription ?? "",
  );
  const [fullDescription, setFullDescription] = useState(
    initialProduct?.fullDescription ?? "",
  );
  const [releasedOrder, setReleasedOrder] = useState(
    String(initialProduct?.releasedOrder ?? defaultReleasedOrder),
  );
  const [isPublished, setIsPublished] = useState(
    initialProduct ? initialProduct.isPublished : true,
  );
  const [featured, setFeatured] = useState(Boolean(initialProduct?.featured));
  const [newArrival, setNewArrival] = useState(
    initialProduct ? Boolean(initialProduct.newArrival) : true,
  );
  const [collectionIds, setCollectionIds] = useState<string[]>(
    initialProduct?.collectionIds ?? [],
  );
  const [images, setImages] = useState<EditableImage[]>(
    initialProduct && initialProduct.images.length > 0
      ? initialProduct.images.map((img) => ({
          url: img.url,
          alt: img.alt,
          isPrimary: img.isPrimary,
        }))
      : [{ url: "", alt: "", isPrimary: true }],
  );
  const [finishes, setFinishes] = useState<EditableFinish[]>(
    initialProduct && initialProduct.finishes.length > 0
      ? initialProduct.finishes.map((f) => ({
          name: f.name,
          swatchHex: f.swatchHex,
          isDefault: f.isDefault,
        }))
      : [{ name: "Natural Walnut", swatchHex: "#765B46", isDefault: true }],
  );

  function toggleCollection(id: string) {
    setCollectionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleMultiUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setSuccess(null);
    setIsUploading(true);

    try {
      const uploaded: EditableImage[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadCatalogImage(file, "products");
        uploaded.push({
          url,
          alt: name.trim() || file.name.replace(/\.[^.]+$/, ""),
          isPrimary: false,
        });
      }

      setImages((prev) => {
        const existing = prev.filter((item) => item.url.trim().length > 0);
        const merged = [...existing, ...uploaded];
        if (merged.length > 0 && !merged.some((item) => item.isPrimary)) {
          merged[0].isPrimary = true;
        }
        return merged;
      });
      setSuccess(
        uploaded.length === 1
          ? "Image uploaded."
          : `${uploaded.length} images uploaded.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setIsUploading(false);
      if (multiUploadRef.current) multiUploadRef.current.value = "";
    }
  }

  async function handleSingleRowUpload(index: number, file: File | undefined) {
    if (!file) return;
    setError(null);
    setSuccess(null);
    setIsUploading(true);

    try {
      const url = await uploadCatalogImage(file, "products");
      setImages((prev) =>
        prev.map((item, i) =>
          i === index
            ? {
                ...item,
                url,
                alt: item.alt.trim() || name.trim() || file.name.replace(/\.[^.]+$/, ""),
              }
            : item,
        ),
      );
      setSuccess("Image uploaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await saveProductAction({
        id: initialProduct?.id,
        name,
        slug: slug || slugify(name),
        sku,
        categoryId,
        priceEtb: Number(priceEtb),
        originalPriceEtb: originalPriceEtb.trim() ? Number(originalPriceEtb) : null,
        availability,
        material,
        finishSummary,
        dimensions,
        shortDescription,
        fullDescription,
        featured,
        newArrival,
        isPublished,
        releasedOrder: Number(releasedOrder),
        collectionIds,
        images,
        finishes,
      });

      if (!res.ok) {
        setError(res.error || "Unable to save product.");
      } else {
        const savedFlag = initialProduct ? "updated" : "created";
        router.push(`/products?saved=${savedFlag}`);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!initialProduct) return;
    startTransition(async () => {
      const res = await deleteProductAction(initialProduct.id);
      if (!res.ok) {
        setConfirmDeleteOpen(false);
        setError(res.error || "Unable to delete product.");
      } else {
        router.push("/products?saved=deleted");
        router.refresh();
      }
    });
  }

  const busy = isPending || isUploading;

  return (
    <form className={ui.stack} onSubmit={handleSubmit}>
      {error ? (
        <FeedbackBanner
          type="err"
          text={error}
          onDismiss={() => setError(null)}
        />
      ) : null}
      {success ? (
        <FeedbackBanner
          type="ok"
          text={success}
          onDismiss={() => setSuccess(null)}
        />
      ) : null}

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Core details</h2>
        </div>

        <div className={ui.formGrid}>
          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Product name *</span>
            <input
              className={ui.input}
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>URL slug *</span>
            <input
              className={ui.input}
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>SKU *</span>
            <input
              className={ui.input}
              required
              placeholder="FRM-SF-001"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Category *</span>
            <select
              className={ui.select}
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Price (ETB) *</span>
            <input
              className={ui.input}
              type="number"
              min="0"
              step="1"
              required
              value={priceEtb}
              onChange={(e) => setPriceEtb(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Original price (ETB, optional)</span>
            <input
              className={ui.input}
              type="number"
              min="0"
              step="1"
              placeholder="Leave blank if not on sale"
              value={originalPriceEtb}
              onChange={(e) => setOriginalPriceEtb(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Availability *</span>
            <select
              className={ui.select}
              value={availability}
              onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
            >
              <option value="In Stock">In Stock</option>
              <option value="On Request">On Request</option>
              <option value="Sold Out">Sold Out</option>
            </select>
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Release / sort order</span>
            <input
              className={ui.input}
              type="number"
              step="1"
              value={releasedOrder}
              onChange={(e) => setReleasedOrder(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Material *</span>
            <input
              className={ui.input}
              required
              placeholder="Solid Walnut & Bouclé"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Finish summary *</span>
            <input
              className={ui.input}
              required
              placeholder="Matte oiled walnut base"
              value={finishSummary}
              onChange={(e) => setFinishSummary(e.target.value)}
            />
          </label>

          <label className={`${ui.formField} ${ui.formFieldFull}`}>
            <span className={ui.fieldLabel}>Dimensions *</span>
            <input
              className={ui.input}
              required
              placeholder="W 232 × D 96 × H 76 cm · Seat H 42 cm"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
            />
          </label>

          <label className={`${ui.formField} ${ui.formFieldFull}`}>
            <span className={ui.fieldLabel}>Short description *</span>
            <textarea
              className={ui.textarea}
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />
          </label>

          <label className={`${ui.formField} ${ui.formFieldFull}`}>
            <span className={ui.fieldLabel}>Full description *</span>
            <textarea
              className={ui.textarea}
              style={{ minHeight: "7.5rem" }}
              required
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
            />
          </label>
        </div>

        <div className={ui.checkboxRow} style={{ marginTop: "1.1rem" }}>
          <label className={ui.checkboxLabel}>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span>Published on storefront</span>
          </label>
          <label className={ui.checkboxLabel}>
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <span>Featured (Selected pieces)</span>
          </label>
          <label className={ui.checkboxLabel}>
            <input
              type="checkbox"
              checked={newArrival}
              onChange={(e) => setNewArrival(e.target.checked)}
            />
            <span>New arrival badge</span>
          </label>
        </div>
      </div>

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Room collections</h2>
        </div>
        <div className={ui.checkboxRow}>
          {collections.map((col) => (
            <label key={col.id} className={ui.checkboxLabel}>
              <input
                type="checkbox"
                checked={collectionIds.includes(col.id)}
                onChange={() => toggleCollection(col.id)}
              />
              <span>{col.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle}>Product images</h2>
            <p className={ui.productMeta}>
              Upload JPG, PNG, WebP, or AVIF files (max 10 MB each), or paste an image URL.
            </p>
          </div>
          <div className={ui.headerActions}>
            <input
              ref={multiUploadRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              hidden
              onChange={(e) => void handleMultiUpload(e.target.files)}
            />
            <button
              type="button"
              className={ui.primaryBtn}
              disabled={isUploading}
              onClick={() => multiUploadRef.current?.click()}
            >
              {isUploading ? "Uploading…" : "+ Upload images"}
            </button>
            <button
              type="button"
              className={ui.secondaryBtn}
              onClick={() =>
                setImages((prev) => [...prev, { url: "", alt: "", isPrimary: false }])
              }
            >
              + Add URL row
            </button>
          </div>
        </div>

        <div className={ui.stack} style={{ gap: "0.7rem" }}>
          {images.map((img, idx) => (
            <div
              key={idx}
              className={`${ui.repeatRow} ${ui.imageRow}`}
              style={{
                gridTemplateColumns:
                  "3.4rem minmax(0, 1.2fr) minmax(0, 0.9fr) auto auto auto",
              }}
            >
              {img.url.trim() ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className={ui.thumb}
                  src={resolveAdminImageUrl(img.url.trim())}
                  alt={img.alt || "Preview"}
                />
              ) : (
                <div className={ui.thumb} />
              )}

              <input
                className={ui.input}
                placeholder="Uploaded image URL or /images/products/..."
                value={img.url}
                onChange={(e) =>
                  setImages((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, url: e.target.value } : item,
                    ),
                  )
                }
              />

              <input
                className={ui.input}
                placeholder="Alt description"
                value={img.alt}
                onChange={(e) =>
                  setImages((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, alt: e.target.value } : item,
                    ),
                  )
                }
              />

              <label
                className={ui.smallBtn}
                style={{ cursor: isUploading ? "wait" : "pointer" }}
              >
                {isUploading ? "…" : "Upload"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  hidden
                  disabled={isUploading}
                  onChange={(e) => {
                    void handleSingleRowUpload(idx, e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>

              <label className={ui.checkboxLabel}>
                <input
                  type="radio"
                  name="primaryImage"
                  checked={img.isPrimary}
                  onChange={() =>
                    setImages((prev) =>
                      prev.map((item, i) => ({ ...item, isPrimary: i === idx })),
                    )
                  }
                />
                <span>Primary</span>
              </label>

              <div className={ui.rowActions}>
                <button
                  type="button"
                  className={ui.smallBtn}
                  disabled={idx === 0}
                  aria-label="Move image up"
                  onClick={() => moveImage(idx, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={ui.smallBtn}
                  disabled={idx === images.length - 1}
                  aria-label="Move image down"
                  onClick={() => moveImage(idx, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={`${ui.smallBtn} ${ui.smallDanger}`}
                  disabled={images.length <= 1}
                  onClick={() =>
                    setImages((prev) => {
                      const next = prev.filter((_, i) => i !== idx);
                      if (next.length > 0 && !next.some((item) => item.isPrimary)) {
                        next[0].isPrimary = true;
                      }
                      return next;
                    })
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle}>Finish color options</h2>
            <p className={ui.productMeta}>
              Click any swatch to pick a color visually, or type a hex code.
            </p>
          </div>
          <button
            type="button"
            className={ui.secondaryBtn}
            onClick={() =>
              setFinishes((prev) => [
                ...prev,
                { name: "", swatchHex: "#DCD3C5", isDefault: false },
              ])
            }
          >
            + Add finish
          </button>
        </div>
        <div className={ui.stack} style={{ gap: "0.7rem" }}>
          {finishes.map((finish, idx) => (
            <div
              key={idx}
              className={`${ui.repeatRow} ${ui.finishRow}`}
              style={{ gridTemplateColumns: "2.4rem minmax(0, 1fr) 8.5rem auto auto" }}
            >
              <input
                type="color"
                aria-label={`Pick color for ${finish.name || `finish ${idx + 1}`}`}
                value={
                  /^#[0-9A-Fa-f]{6}$/.test(finish.swatchHex)
                    ? finish.swatchHex
                    : "#765B46"
                }
                onChange={(e) =>
                  setFinishes((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? { ...item, swatchHex: e.target.value.toUpperCase() }
                        : item,
                    ),
                  )
                }
                style={{
                  width: "2.25rem",
                  height: "2.25rem",
                  padding: "0.1rem",
                  border: "1px solid #d9d3c9",
                  borderRadius: "0.4rem",
                  background: "#fff",
                  cursor: "pointer",
                }}
              />
              <input
                className={ui.input}
                placeholder="Warm Ivory"
                value={finish.name}
                onChange={(e) =>
                  setFinishes((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, name: e.target.value } : item,
                    ),
                  )
                }
              />
              <input
                className={ui.input}
                placeholder="#F5F2EC"
                value={finish.swatchHex}
                onChange={(e) =>
                  setFinishes((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, swatchHex: e.target.value } : item,
                    ),
                  )
                }
              />
              <label className={ui.checkboxLabel}>
                <input
                  type="radio"
                  name="defaultFinish"
                  checked={finish.isDefault}
                  onChange={() =>
                    setFinishes((prev) =>
                      prev.map((item, i) => ({ ...item, isDefault: i === idx })),
                    )
                  }
                />
                <span>Default</span>
              </label>
              <button
                type="button"
                className={`${ui.smallBtn} ${ui.smallDanger}`}
                onClick={() =>
                  setFinishes((prev) => prev.filter((_, i) => i !== idx))
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={ui.headerActions} style={{ justifyContent: "space-between" }}>
        <div className={ui.headerActions}>
          <button type="submit" className={ui.primaryBtn} disabled={busy}>
            {isPending
              ? "Saving…"
              : initialProduct
                ? "Save changes"
                : "Create product"}
          </button>
          <Link className={ui.secondaryBtn} href="/products">
            Back to products
          </Link>
        </div>

        {initialProduct ? (
          <button
            type="button"
            className={ui.dangerBtn}
            disabled={busy}
            onClick={() => setConfirmDeleteOpen(true)}
          >
            Delete product
          </button>
        ) : null}
      </div>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete product?"
        itemName={initialProduct?.name}
        description="This will permanently remove the product, its images, finishes, and collection links from the catalog. This action cannot be undone."
        confirmLabel="Delete product"
        pending={isPending}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </form>
  );
}
