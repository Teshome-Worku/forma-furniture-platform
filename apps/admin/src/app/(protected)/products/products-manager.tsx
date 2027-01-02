"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  deleteProductAction,
  toggleProductFieldAction,
  updateProductAvailabilityAction,
} from "@/app/(protected)/catalog-actions";
import { ConfirmModal } from "@/components/confirm-modal";
import { FeedbackBanner } from "@/components/feedback-banner";
import {
  formatEtb,
  getStorefrontUrl,
  has3DModelSlug,
  resolveAdminImageUrl,
  type AdminCategory,
  type AdminProductSummary,
  type AvailabilityStatus,
} from "@/lib/catalog-types";
import ui from "../admin-ui.module.css";

type ProductsManagerProps = {
  products: AdminProductSummary[];
  categories: AdminCategory[];
  initialMessage?: string | null;
};

const PAGE_SIZE = 10;

export function ProductsManager({
  products,
  categories,
  initialMessage = null,
}: ProductsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    initialMessage ? { type: "ok", text: initialMessage } : null,
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminProductSummary | null>(null);

  useEffect(() => {
    if (initialMessage) {
      window.history.replaceState(null, "", "/products");
    }
  }, [initialMessage]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) return false;
      if (statusFilter === "published" && !p.isPublished) return false;
      if (statusFilter === "hidden" && p.isPublished) return false;
      if (statusFilter === "In Stock" && p.availability !== "In Stock") return false;
      if (statusFilter === "On Request" && p.availability !== "On Request") return false;
      if (statusFilter === "Sold Out" && p.availability !== "Sold Out") return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.categoryName} ${p.material}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedProducts = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const showingStart = filtered.length === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(startIndex + PAGE_SIZE, filtered.length);

  const hasActiveFilters =
    search.trim().length > 0 || categoryFilter !== "all" || statusFilter !== "all";

  function clearFilters() {
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  function runAction(task: () => Promise<{ ok: boolean; error?: string; message?: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await task();
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error || "Action failed." });
      } else if (res.message) {
        setFeedback({ type: "ok", text: res.message });
      }
      router.refresh();
    });
  }

  return (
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
          placeholder="Search name, SKU, material…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Search products"
        />

        <select
          className={ui.select}
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className={ui.select}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published only</option>
          <option value="hidden">Hidden only</option>
          <option value="In Stock">In Stock</option>
          <option value="On Request">On Request</option>
          <option value="Sold Out">Sold Out</option>
        </select>

        {hasActiveFilters ? (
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
            padding: "2rem 1rem",
          }}
        >
          <p className={ui.emptyState} style={{ margin: 0, padding: 0 }}>
            No products match your current filter.
          </p>
          {hasActiveFilters ? (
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
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Featured</th>
                  <th>Published</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className={ui.productCell}>
                      {product.primaryImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className={ui.thumb}
                          src={resolveAdminImageUrl(product.primaryImageUrl)}
                          alt={product.primaryImageAlt}
                        />
                      ) : (
                        <div className={ui.thumb} />
                      )}
                      <div>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "0.4rem",
                          }}
                        >
                          <Link
                            className={ui.productName}
                            href={`/products/${product.id}`}
                          >
                            {product.name}
                          </Link>
                          {has3DModelSlug(product.slug) ? (
                            <a
                              href={getStorefrontUrl(`/3d-experience/${product.slug}`)}
                              target="_blank"
                              rel="noreferrer"
                              className={`${ui.pill} ${ui.pillGreen}`}
                              title="Open interactive 3D showroom"
                              style={{
                                textDecoration: "none",
                                fontSize: "0.62rem",
                                padding: "0.14rem 0.48rem",
                              }}
                            >
                              3D ↗
                            </a>
                          ) : null}
                        </div>
                        <p className={ui.productMeta}>
                          {product.sku} · {product.material}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>{product.categoryName}</td>
                  <td className={ui.tabular}>{formatEtb(product.priceEtb)}</td>
                  <td>
                    <select
                      className={ui.select}
                      style={{ minHeight: "2rem", padding: "0.2rem 0.5rem", fontSize: "0.75rem" }}
                      value={product.availability}
                      disabled={isPending}
                      aria-label={`Availability for ${product.name}`}
                      onChange={(e) =>
                        runAction(() =>
                          updateProductAvailabilityAction(
                            product.id,
                            e.target.value as AvailabilityStatus,
                          ),
                        )
                      }
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="On Request">On Request</option>
                      <option value="Sold Out">Sold Out</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={isPending}
                      className={`${ui.toggleBtn} ${
                        product.featured ? ui.toggleOn : ui.toggleOff
                      }`}
                      onClick={() =>
                        runAction(() =>
                          toggleProductFieldAction(
                            product.id,
                            "featured",
                            !product.featured,
                          ),
                        )
                      }
                    >
                      {product.featured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={isPending}
                      className={`${ui.toggleBtn} ${
                        product.isPublished ? ui.toggleOn : ui.toggleOff
                      }`}
                      onClick={() =>
                        runAction(() =>
                          toggleProductFieldAction(
                            product.id,
                            "is_published",
                            !product.isPublished,
                          ),
                        )
                      }
                    >
                      {product.isPublished ? "Published" : "Hidden"}
                    </button>
                  </td>
                  <td>
                    <div className={ui.rowActions}>
                      <Link className={ui.smallBtn} href={`/products/${product.id}`}>
                        Edit
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        className={`${ui.smallBtn} ${ui.smallDanger}`}
                        onClick={() => setDeleteTarget(product)}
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
              borderTop: "1px solid color-mix(in srgb, var(--forma-border-subtle) 80%, transparent)",
            }}
          >
            <p className={ui.productMeta} style={{ margin: 0 }}>
              Showing <strong>{showingStart}</strong>–<strong>{showingEnd}</strong> of{" "}
              <strong>{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "product" : "products"}
            </p>

            {totalPages > 1 ? (
              <nav
                aria-label="Products pagination"
                style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.4rem" }}
              >
                <button
                  type="button"
                  className={ui.smallBtn}
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage(safePage - 1)}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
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
                ))}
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete product?"
        itemName={deleteTarget?.name}
        description="This will permanently remove the product, its images, finishes, and collection links. This action cannot be undone."
        confirmLabel="Delete product"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const targetId = deleteTarget.id;
          setFeedback(null);
          startTransition(async () => {
            const res = await deleteProductAction(targetId);
            setDeleteTarget(null);
            if (!res.ok) {
              setFeedback({ type: "err", text: res.error || "Action failed." });
            } else if (res.message) {
              setFeedback({ type: "ok", text: res.message });
            }
            router.refresh();
          });
        }}
      />
    </div>
  );
}
