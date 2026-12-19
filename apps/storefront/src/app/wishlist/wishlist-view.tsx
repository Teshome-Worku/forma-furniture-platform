"use client";

import Link from "next/link";
import { ProductCard } from "@/components/catalog/product-card";
import { useStorefrontStore } from "@/components/providers/storefront-store-provider";
import styles from "./wishlist.module.css";

export function WishlistView() {
  const { isHydrated, wishlistProducts, wishlistCount, bagItemCount } =
    useStorefrontStore();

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

      {!isHydrated ? (
        <section className={styles.stateBox} aria-label="Loading wishlist">
          <p className={styles.stateText}>Loading your saved wishlist…</p>
        </section>
      ) : wishlistProducts.length === 0 ? (
        <section className={styles.emptyState} aria-label="Empty wishlist">
          <h2 className={styles.emptyHeading}>Your wishlist is empty.</h2>
          <p className={styles.emptyText}>
            Save furniture and objects while exploring the FORMA catalog to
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
              <ProductCard
                key={product.id}
                product={product}
                sizes="(max-width: 520px) 92vw, (max-width: 1023px) 46vw, 24vw"
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
