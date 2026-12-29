import Image from "next/image";
import Link from "next/link";
import { formatCatalogPrice } from "@/data/products";
import type { Product } from "@/types/catalog";
import { WishlistButton } from "./wishlist-button";
import styles from "./product-card.module.css";

export type ProductCardView = "grid" | "list";

type ProductCardProps = {
  product: Product;
  view?: ProductCardView;
  sizes?: string;
};

export function ProductCard({
  product,
  view = "grid",
  sizes,
}: ProductCardProps) {
  const secondaryImage = product.images[1];
  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";
  const isList = view === "list";

  const resolvedSizes =
    sizes ??
    (isList
      ? "(max-width: 640px) 128px, 210px"
      : "(max-width: 1023px) 46vw, 24vw");

  const availabilityClass = isSoldOut
    ? styles.statusSoldOut
    : isOnRequest
      ? styles.statusOnRequest
      : styles.statusInStock;

  return (
    <article
      className={`${styles.card} ${isList ? styles.cardList : ""} ${
        isSoldOut ? styles.soldOutCard : ""
      }`}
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
              sizes={resolvedSizes}
            />
            {secondaryImage ? (
              <Image
                className={`${styles.image} ${styles.secondaryImage}`}
                src={secondaryImage.src}
                alt=""
                aria-hidden="true"
                fill
                sizes={resolvedSizes}
              />
            ) : null}
          </div>
        </Link>

        {product.newArrival || product.has3DModel ? (
          <div className={styles.badges} aria-hidden="true">
            {product.newArrival ? (
              <span className={styles.newBadge}>New</span>
            ) : null}
            {product.has3DModel ? (
              <span className={styles.modelBadge}>3D</span>
            ) : null}
          </div>
        ) : null}

        {!isList ? (
          <div className={styles.wishlistSlot}>
            <WishlistButton
              productId={product.id}
              productName={product.name}
              variant="icon"
            />
          </div>
        ) : null}
      </div>

      <div className={`${styles.body} ${isList ? styles.bodyList : ""}`}>
        <div className={styles.metaRow}>
          <p className={styles.category}>{product.category}</p>
          <span className={`${styles.availability} ${availabilityClass}`}>
            {product.availability}
          </span>
        </div>

        <h3 className={styles.name}>
          <Link className={styles.nameLink} href={`/shop/${product.slug}`}>
            {product.name}
          </Link>
        </h3>

        <p className={styles.material}>{product.material}</p>

        {isList ? (
          <p className={styles.shortDescription}>{product.shortDescription}</p>
        ) : null}

        <div className={isList ? styles.listFooter : styles.footer}>
          <div className={styles.priceRow}>
            <span className={styles.price}>
              {formatCatalogPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price ? (
              <span className={styles.originalPrice}>
                <span className={styles.visuallyHidden}>Original price: </span>
                {formatCatalogPrice(product.originalPrice)}
              </span>
            ) : null}
          </div>

          <div className={isList ? styles.listActions : styles.gridActions}>
            <Link
              className={styles.detailsButton}
              href={`/shop/${product.slug}`}
              aria-label={`View details for ${product.name}`}
            >
              View details
            </Link>
            {isList ? (
              <WishlistButton
                productId={product.id}
                productName={product.name}
                variant="icon"
              />
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
