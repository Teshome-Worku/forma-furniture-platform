import Image from "next/image";
import Link from "next/link";
import { formatCatalogPrice } from "@/data/products";
import type { Product } from "@/types/catalog";
import { WishlistButton } from "./wishlist-button";
import styles from "./product-card.module.css";

type ProductCardProps = {
  product: Product;
  sizes?: string;
};

export function ProductCard({
  product,
  sizes = "(max-width: 640px) 92vw, (max-width: 1023px) 46vw, 24vw",
}: ProductCardProps) {
  const secondaryImage = product.images[1];
  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";

  return (
    <article
      className={`${styles.card} ${isSoldOut ? styles.soldOutCard : ""}`}
    >
      <figure className={styles.figure}>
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

          <div className={styles.wishlistSlot}>
            <WishlistButton
              productId={product.id}
              productName={product.name}
              variant="icon"
            />
          </div>
        </div>

        <figcaption className={styles.caption}>
          <Link className={styles.captionLink} href={`/shop/${product.slug}`}>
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

            <h3 className={styles.name}>{product.name}</h3>

            <div className={styles.priceRow}>
              <span className={styles.price}>
                {formatCatalogPrice(product.price)}
              </span>
              {product.originalPrice ? (
                <span className={styles.originalPrice}>
                  <span className={styles.visuallyHidden}>
                    Original price:{" "}
                  </span>
                  {formatCatalogPrice(product.originalPrice)}
                </span>
              ) : null}
            </div>
          </Link>
        </figcaption>
      </figure>
    </article>
  );
}
