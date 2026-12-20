"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatCatalogPrice } from "@/data/products";
import type { Product } from "@/types/catalog";
import { FinishColorSelector } from "./finish-color-selector";
import styles from "./wishlist-product-card.module.css";

type WishlistProductCardProps = {
  product: Product;
  onMoveToBag: (product: Product, finishColor: string) => void;
  onRemoveFromWishlist: (productId: string) => void;
  sizes?: string;
};

export function WishlistProductCard({
  product,
  onMoveToBag,
  onRemoveFromWishlist,
  sizes = "(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw",
}: WishlistProductCardProps) {
  const isInStock = product.availability === "In Stock";
  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";

  const finishOptions =
    product.colorOptions.length > 0
      ? product.colorOptions
      : [{ name: product.color, swatchHex: "#765B46" }];
  const hasMultipleFinishes = finishOptions.length > 1;
  const singleFinish = finishOptions[0];

  const [selectedFinish, setSelectedFinish] = useState<string | null>(
    hasMultipleFinishes ? null : singleFinish.name,
  );
  const [selectionPrompt, setSelectionPrompt] = useState<string | null>(null);

  const secondaryImage = product.images[1];

  function handleMoveClick() {
    if (!isInStock) return;

    if (!selectedFinish) {
      setSelectionPrompt(
        "Please select a finish color above before moving to bag.",
      );
      return;
    }

    setSelectionPrompt(null);
    onMoveToBag(product, selectedFinish);
  }

  return (
    <article
      className={`${styles.card} ${isSoldOut ? styles.soldOutCard : ""}`}
    >
      <div className={styles.mediaWrapper}>
        <Link
          className={styles.imageLink}
          href={`/shop/${product.slug}`}
          aria-label={`View ${product.name}`}
        >
          <div className={styles.imageFrame}>
            <Image
              className={`${styles.image} ${styles.primaryImage}`}
              src={product.image}
              alt={product.imageAlt}
              fill
              sizes={sizes}
            />
            {secondaryImage ? (
              <Image
                className={`${styles.image} ${styles.secondaryImage}`}
                src={secondaryImage.src}
                alt=""
                aria-hidden="true"
                fill
                sizes={sizes}
              />
            ) : null}
          </div>
        </Link>
      </div>

      <div className={styles.body}>
        <div className={styles.metaRow}>
          <p className={styles.category}>{product.category}</p>
          <p
            className={`${styles.availability} ${
              isSoldOut
                ? styles.soldOutText
                : isOnRequest
                  ? styles.onRequestText
                  : styles.inStockText
            }`}
          >
            {product.availability}
          </p>
        </div>

        <h2 className={styles.name}>
          <Link className={styles.nameLink} href={`/shop/${product.slug}`}>
            {product.name}
          </Link>
        </h2>

        <div className={styles.priceRow}>
          <span className={styles.price}>
            {formatCatalogPrice(product.price)}
          </span>
          {product.originalPrice ? (
            <span className={styles.originalPrice}>
              <span className={styles.visuallyHidden}>Original price: </span>
              {formatCatalogPrice(product.originalPrice)}
            </span>
          ) : null}
        </div>

        <div className={styles.commerceArea}>
          {isInStock ? (
            <>
              {hasMultipleFinishes ? (
                <FinishColorSelector
                  options={finishOptions}
                  selectedColor={selectedFinish}
                  onSelectColor={(colorName) => {
                    setSelectedFinish(colorName);
                    setSelectionPrompt(null);
                  }}
                  placeholderLabel="Select a finish"
                  compact
                  groupLabel={`Finish options for ${product.name}`}
                />
              ) : (
                <div className={styles.singleFinishRow}>
                  <span
                    className={styles.singleSwatch}
                    style={{ backgroundColor: singleFinish.swatchHex }}
                    aria-hidden="true"
                  />
                  <span className={styles.singleFinishText}>
                    Finish:{" "}
                    <strong className={styles.singleFinishName}>
                      {singleFinish.name}
                    </strong>
                  </span>
                </div>
              )}

              {selectionPrompt ? (
                <p className={styles.selectionWarning} role="status">
                  {selectionPrompt}
                </p>
              ) : null}

              <button
                type="button"
                className={styles.moveToBagButton}
                onClick={handleMoveClick}
              >
                Move to bag
              </button>
            </>
          ) : null}

          {isSoldOut ? (
            <>
              <button
                type="button"
                className={styles.disabledButton}
                disabled
              >
                Sold out
              </button>
              <p className={styles.statusNote}>
                This piece is currently sold out and remains saved in your
                wishlist.
              </p>
            </>
          ) : null}

          {isOnRequest ? (
            <p className={styles.statusNote}>
              Available on request — crafted to order and cannot be added
              directly to the bag. Inspect details to inquire when concierge
              ordering opens.
            </p>
          ) : null}

          <div className={styles.secondaryActions}>
            <Link
              className={styles.viewProductLink}
              href={`/shop/${product.slug}`}
              aria-label={`View product: ${product.name}`}
            >
              View product
            </Link>
            <button
              type="button"
              className={styles.removeButton}
              aria-label={`Remove ${product.name} from wishlist`}
              onClick={() => onRemoveFromWishlist(product.id)}
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
