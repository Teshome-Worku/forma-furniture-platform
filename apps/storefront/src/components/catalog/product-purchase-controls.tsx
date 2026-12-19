"use client";

import Link from "next/link";
import { useState } from "react";
import {
  MAX_BAG_ITEM_QUANTITY,
  useStorefrontStore,
} from "@/components/providers/storefront-store-provider";
import type { Product } from "@/types/catalog";
import { WishlistButton } from "./wishlist-button";
import styles from "./product-purchase-controls.module.css";

type ProductPurchaseControlsProps = {
  product: Product;
};

export function ProductPurchaseControls({
  product,
}: ProductPurchaseControlsProps) {
  const { addToBag } = useStorefrontStore();
  const [selectedColor, setSelectedColor] = useState(product.color);
  const [quantity, setQuantity] = useState(1);
  const [bagFeedback, setBagFeedback] = useState<string | null>(null);
  const [requestNoticeOpen, setRequestNoticeOpen] = useState(false);

  const isInStock = product.availability === "In Stock";
  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";

  function handleAddToBag() {
    const result = addToBag(product.id, selectedColor, quantity);
    if (result.ok) {
      setBagFeedback(
        `Added ${quantity} × ${product.name} (${selectedColor}) to your shopping bag.`,
      );
    } else if (result.reason) {
      setBagFeedback(result.reason);
    }
  }

  return (
    <div className={styles.wrapper}>
      {product.colorOptions.length > 0 ? (
        <div className={styles.optionBlock}>
          <p className={styles.specLabel}>
            Finish color:{" "}
            <span className={styles.selectedValue}>{selectedColor}</span>
          </p>
          <div className={styles.swatches} role="group" aria-label="Color options">
            {product.colorOptions.map((option) => {
              const isSelected = option.name === selectedColor;
              return (
                <button
                  key={option.name}
                  type="button"
                  className={`${styles.swatchButton} ${
                    isSelected ? styles.swatchSelected : ""
                  }`}
                  onClick={() => {
                    setSelectedColor(option.name);
                    setBagFeedback(null);
                  }}
                  aria-label={`Select color ${option.name}`}
                  aria-pressed={isSelected}
                  title={option.name}
                >
                  <span
                    className={styles.swatchFill}
                    style={{ backgroundColor: option.swatchHex }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className={styles.controlsArea}>
        {isInStock ? (
          <>
            <div className={styles.actionRow}>
              <div className={styles.quantityControl} aria-label="Quantity">
                <button
                  type="button"
                  className={styles.qtyButton}
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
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
                    setQuantity((prev) =>
                      Math.min(MAX_BAG_ITEM_QUANTITY, prev + 1),
                    )
                  }
                  disabled={quantity >= MAX_BAG_ITEM_QUANTITY}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className={styles.addButton}
                onClick={handleAddToBag}
              >
                Add to bag
              </button>
            </div>

            <div className={styles.secondaryRow}>
              <WishlistButton
                productId={product.id}
                productName={product.name}
                variant="outline"
              />
            </div>

            {bagFeedback ? (
              <p className={styles.feedback} role="status" aria-live="polite">
                <span>{bagFeedback}</span>{" "}
                <Link className={styles.feedbackLink} href="/bag">
                  View bag
                </Link>
              </p>
            ) : null}
          </>
        ) : null}

        {isSoldOut ? (
          <>
            <div className={styles.secondaryRow}>
              <button
                type="button"
                className={styles.disabledButton}
                disabled
                aria-describedby="sold-out-note"
              >
                Sold out
              </button>
              <WishlistButton
                productId={product.id}
                productName={product.name}
                variant="outline"
              />
            </div>
            <p className={styles.statusNote} id="sold-out-note">
              This piece is currently unavailable and cannot be added to your
              shopping bag. Save it to your wishlist to revisit later.
            </p>
          </>
        ) : null}

        {isOnRequest ? (
          <>
            <div className={styles.secondaryRow}>
              <button
                type="button"
                className={styles.requestButton}
                aria-expanded={requestNoticeOpen}
                onClick={() => setRequestNoticeOpen((prev) => !prev)}
              >
                Request availability
              </button>
              <WishlistButton
                productId={product.id}
                productName={product.name}
                variant="outline"
              />
            </div>
            <p className={styles.statusNote}>
              Crafted and sourced to order. Because this piece is available on
              request, it is not added directly to the shopping bag.
            </p>
            {requestNoticeOpen ? (
              <div
                className={styles.requestDisclosure}
                role="status"
                aria-live="polite"
              >
                Direct showroom inquiry submission is not yet active in this
                preview. You may save this piece to your wishlist while bespoke
                ordering is being connected.
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      <div className={styles.demoNotice}>
        <p className={styles.demoTitle}>Demonstration catalog</p>
        <p className={styles.demoText}>
          Bag and wishlist selections are saved locally in your browser.
          Prices (ETB) are demonstration figures; checkout and payment are not
          yet active.
        </p>
      </div>
    </div>
  );
}
