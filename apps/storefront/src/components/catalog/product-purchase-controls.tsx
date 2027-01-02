"use client";

import Link from "next/link";
import { useState } from "react";
import {
  MAX_BAG_ITEM_QUANTITY,
  useStorefrontStore,
} from "@/components/providers/storefront-store-provider";
import type { Product } from "@/types/catalog";
import { FinishColorSelector } from "./finish-color-selector";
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

  const isInStock = product.availability === "In Stock";
  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";

  const requestAvailabilityHref = `/contact?${new URLSearchParams({
    topic: "Custom Order",
    product: product.name,
    sku: product.sku,
    finish: selectedColor,
  }).toString()}`;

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
      <FinishColorSelector
        options={product.colorOptions}
        selectedColor={selectedColor}
        onSelectColor={(colorName) => {
          setSelectedColor(colorName);
          setBagFeedback(null);
        }}
        groupLabel="Color options"
      />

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
              <Link
                href={requestAvailabilityHref}
                className={styles.requestButton}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textDecoration: "none",
                }}
              >
                Request availability
              </Link>
              <WishlistButton
                productId={product.id}
                productName={product.name}
                variant="outline"
              />
            </div>
            <p className={styles.statusNote}>
              Crafted and sourced to order with your selected{" "}
              <strong>{selectedColor}</strong> finish. Click{" "}
              <strong>Request availability</strong> to send a direct inquiry to
              our showroom team for lead time and quote confirmation.
            </p>
          </>
        ) : null}
      </div>

      <div className={styles.demoNotice}>
        <p className={styles.demoTitle}>Ordering &amp; pricing note</p>
        <p className={styles.demoText}>
          Prices shown in ETB are demonstration figures. You can submit order
          requests through checkout and availability inquiries directly — no
          online payment is charged today.
        </p>
      </div>
    </div>
  );
}
