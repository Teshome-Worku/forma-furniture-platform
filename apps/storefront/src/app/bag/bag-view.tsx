"use client";

import Image from "next/image";
import Link from "next/link";
import {
  MAX_BAG_ITEM_QUANTITY,
  useStorefrontStore,
} from "@/components/providers/storefront-store-provider";
import { formatCatalogPrice } from "@/data/products";
import styles from "./bag.module.css";

export function BagView() {
  const {
    isHydrated,
    bagItems,
    bagItemCount,
    bagSubtotal,
    updateBagQuantity,
    removeFromBag,
  } = useStorefrontStore();

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Selection</p>
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.heading}>Shopping bag</h1>
            <p className={styles.count} aria-live="polite">
              {!isHydrated
                ? "Checking saved items…"
                : `${bagItemCount} ${bagItemCount === 1 ? "piece" : "pieces"}`}
            </p>
          </div>
          <Link className={styles.continueLink} href="/shop">
            Continue shopping
          </Link>
        </div>
      </header>

      {!isHydrated ? (
        <section className={styles.stateBox} aria-label="Loading shopping bag">
          <p className={styles.stateText}>Loading your shopping bag…</p>
        </section>
      ) : bagItems.length === 0 ? (
        <section className={styles.emptyState} aria-label="Empty shopping bag">
          <h2 className={styles.emptyHeading}>Your shopping bag is empty.</h2>
          <p className={styles.emptyText}>
            Explore our living room, seating, dining, and bedroom pieces to add
            in-stock furniture to your bag.
          </p>
          <div className={styles.emptyActions}>
            <Link className={styles.primaryAction} href="/shop">
              Explore all furniture
            </Link>
            <Link className={styles.secondaryAction} href="/wishlist">
              View wishlist
            </Link>
          </div>
        </section>
      ) : (
        <div className={styles.layout}>
          <section className={styles.itemsSection} aria-label="Bag items">
            <ul className={styles.itemList}>
              {bagItems.map((item) => {
                const { product, finishColor, quantity, lineTotal } = item;
                const itemKey = `${product.id}::${finishColor}`;

                return (
                  <li key={itemKey} className={styles.itemRow}>
                    <Link
                      href={`/shop/${product.slug}`}
                      className={styles.thumbLink}
                      aria-label={`View ${product.name}`}
                    >
                      <div className={styles.thumbFrame}>
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          fill
                          sizes="140px"
                          className={styles.thumbImage}
                        />
                      </div>
                    </Link>

                    <div className={styles.itemBody}>
                      <div className={styles.itemTop}>
                        <div className={styles.itemInfo}>
                          <p className={styles.itemCategory}>
                            {product.category}
                          </p>
                          <h2 className={styles.itemName}>
                            <Link
                              href={`/shop/${product.slug}`}
                              className={styles.itemNameLink}
                            >
                              {product.name}
                            </Link>
                          </h2>
                          <p className={styles.itemMeta}>
                            Finish: {finishColor} · SKU {product.sku}
                          </p>
                          <p className={styles.unitPrice}>
                            Unit price: {formatCatalogPrice(product.price)}
                          </p>
                        </div>

                        <p className={styles.lineTotal}>
                          {formatCatalogPrice(lineTotal)}
                        </p>
                      </div>

                      <div className={styles.itemControls}>
                        <div
                          className={styles.quantityControl}
                          aria-label={`Quantity for ${product.name}`}
                        >
                          <button
                            type="button"
                            className={styles.qtyButton}
                            onClick={() =>
                              updateBagQuantity(
                                product.id,
                                finishColor,
                                quantity - 1,
                              )
                            }
                            disabled={quantity <= 1}
                            aria-label={`Decrease quantity of ${product.name}`}
                          >
                            −
                          </button>
                          <span className={styles.qtyValue} aria-live="polite">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            className={styles.qtyButton}
                            onClick={() =>
                              updateBagQuantity(
                                product.id,
                                finishColor,
                                quantity + 1,
                              )
                            }
                            disabled={quantity >= MAX_BAG_ITEM_QUANTITY}
                            aria-label={`Increase quantity of ${product.name}`}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className={styles.removeButton}
                          onClick={() => removeFromBag(product.id, finishColor)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className={styles.summary} aria-label="Bag summary">
            <h2 className={styles.summaryHeading}>Summary</h2>

            <dl className={styles.summaryList}>
              <div className={styles.summaryRow}>
                <dt>Pieces</dt>
                <dd>{bagItemCount}</dd>
              </div>
              <div className={styles.summaryRow}>
                <dt>Shipping</dt>
                <dd>Calculated at order confirmation</dd>
              </div>
              <div className={`${styles.summaryRow} ${styles.subtotalRow}`}>
                <dt>Subtotal</dt>
                <dd>{formatCatalogPrice(bagSubtotal)}</dd>
              </div>
            </dl>

            <div className={styles.checkoutNotice}>
              <p className={styles.noticeTitle}>Ready to reserve your pieces?</p>
              <p className={styles.noticeText}>
                Prices shown in ETB are demonstration values. Submit your order
                request without online payment—our team will confirm delivery
                and payment directly.
              </p>
            </div>

            <div className={styles.summaryLinks}>
              <Link className={styles.primaryAction} href="/checkout">
                Proceed to checkout
              </Link>
              <Link className={styles.secondaryAction} href="/shop">
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
