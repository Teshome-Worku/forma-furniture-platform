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
      ? "(max-width: 640px) 120px, 184px"
      : "(max-width: 1023px) 46vw, 24vw");

  const metaAndDetails = (
    <>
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

      <h3 className={styles.name}>
        <Link className={styles.nameLink} href={`/shop/${product.slug}`}>
          {product.name}
        </Link>
      </h3>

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
    </>
  );

  return (
    <article
      className={`${styles.card} ${isList ? styles.cardList : ""} ${
        isSoldOut ? styles.soldOutCard : ""
      }`}
    >
      <figure className={`${styles.figure} ${isList ? styles.figureList : ""}`}>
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

        <figcaption
          className={`${styles.caption} ${isList ? styles.captionList : ""}`}
        >
          <div className={styles.captionBody}>{metaAndDetails}</div>

          <div
            className={
              isList ? styles.listFooter : styles.cardFooter
            }
          >
            <Link
              className={styles.viewProductLink}
              href={`/shop/${product.slug}`}
              aria-label={`View product: ${product.name}`}
            >
              View product
            </Link>

            {isList ? (
              <WishlistButton
                productId={product.id}
                productName={product.name}
                variant="icon"
              />
            ) : null}
          </div>
        </figcaption>
      </figure>
    </article>
  );
}
