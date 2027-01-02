"use client";

import Link from "next/link";
import { useState } from "react";
import { WishlistProductCard } from "@/components/catalog/wishlist-product-card";
import { useStorefrontStore } from "@/components/providers/storefront-store-provider";
import type { Product } from "@/types/catalog";
import styles from "./wishlist.module.css";

type MoveFeedback = {
  type: "success" | "error";
  message: string;
};

export function WishlistView() {
  const {
    isHydrated,
    wishlistProducts,
    wishlistCount,
    bagItemCount,
    addToBag,
    removeFromWishlist,
  } = useStorefrontStore();
  const [feedback, setFeedback] = useState<MoveFeedback | null>(null);

  function handleMoveToBag(product: Product, finishColor: string) {
    const result = addToBag(product.id, finishColor, 1);
    if (!result.ok) {
      setFeedback({
        type: "error",
        message:
          result.reason ??
          `${product.name} could not be moved to your shopping bag.`,
      });
      return;
    }

    removeFromWishlist(product.id);
    setFeedback({
      type: "success",
      message: `Moved ${product.name} (${finishColor}) to your shopping bag.`,
    });
  }

  function handleRemoveFromWishlist(productId: string) {
    removeFromWishlist(productId);
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Saved Selection</p>
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.heading}>Wishlist</h1>
            <p className={styles.count} aria-live="polite">
              {!isHydrated
                ? "Checking saved pieces…"
                : `${wishlistCount} ${
                    wishlistCount === 1 ? "saved piece" : "saved pieces"
                  }`}
            </p>
          </div>

          <div className={styles.headerLinks}>
            <Link className={styles.textLink} href="/shop">
              Continue shopping
            </Link>
            {isHydrated && bagItemCount > 0 ? (
              <Link className={styles.textLink} href="/bag">
                Shopping bag ({bagItemCount})
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      {feedback ? (
        <div
          className={`${styles.feedbackBanner} ${
            feedback.type === "error" ? styles.feedbackError : ""
          }`}
          role="status"
          aria-live="polite"
        >
          <p className={styles.feedbackText}>
            <span>{feedback.message}</span>{" "}
            {feedback.type === "success" ? (
              <Link className={styles.feedbackLink} href="/bag">
                View bag
              </Link>
            ) : null}
          </p>
          <button
            type="button"
            className={styles.feedbackDismiss}
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {!isHydrated ? (
        <section className={styles.stateBox} aria-label="Loading wishlist">
          <p className={styles.stateText}>Loading your saved wishlist…</p>
        </section>
      ) : wishlistProducts.length === 0 ? (
        <section className={styles.emptyState} aria-label="Empty wishlist">
          <h2 className={styles.emptyHeading}>Your wishlist is empty.</h2>
          <p className={styles.emptyText}>
            Save furniture and objects while exploring the ZED Furniture catalog to
            keep pieces together for your space.
          </p>
          <div className={styles.emptyActions}>
            <Link className={styles.primaryAction} href="/shop">
              Explore all furniture
            </Link>
            <Link className={styles.secondaryAction} href="/collections">
              Browse collections
            </Link>
          </div>
        </section>
      ) : (
        <section className={styles.gridSection} aria-label="Saved pieces">
          <div className={styles.grid}>
            {wishlistProducts.map((product) => (
              <WishlistProductCard
                key={product.id}
                product={product}
                onMoveToBag={handleMoveToBag}
                onRemoveFromWishlist={handleRemoveFromWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
