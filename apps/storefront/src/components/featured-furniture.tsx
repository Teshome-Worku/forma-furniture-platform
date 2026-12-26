import Image from "next/image";
import Link from "next/link";
import { formatCatalogPrice } from "@/data/products";
import type { Product } from "@/types/catalog";
import { WishlistButton } from "./catalog/wishlist-button";
import styles from "./featured-furniture.module.css";

type FeaturedFurnitureProps = {
  products: Product[];
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export function FeaturedFurniture({ products }: FeaturedFurnitureProps) {
  if (products.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="featured-furniture-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <div className={styles.introCopy}>
            <p className={styles.eyebrow}>A few of our favorites</p>
            <h2 className={styles.heading} id="featured-furniture-title">
              Selected pieces
            </h2>
            <p className={styles.description}>
              Furniture chosen for its form, material, and place in everyday life.
            </p>
          </div>

          <Link className={styles.viewAll} href="/shop">
            View all furniture
            <ArrowRightIcon />
          </Link>
        </header>

        <div className={styles.grid}>
          {products.map((product, index) => (
            <article
              className={`${styles.item} ${index === 0 ? styles.leadItem : ""}`}
              key={product.id}
            >
              <figure className={styles.figure}>
                <div className={styles.imageFrame}>
                  <Link
                    href={`/shop/${product.slug}`}
                    className={styles.imageLink}
                    aria-label={`View ${product.name}`}
                  >
                    <Image
                      className={styles.image}
                      src={product.image}
                      alt={product.imageAlt}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 640px) 92vw, (max-width: 1023px) 46vw, 42vw"
                    />
                  </Link>
                  <div className={styles.wishlist}>
                    <WishlistButton productId={product.id} productName={product.name} />
                  </div>
                </div>
                <figcaption className={styles.caption}>
                  <div className={styles.metaRow}>
                    <p className={styles.category}>{product.category}</p>
                    <p className={styles.availability}>{product.availability}</p>
                  </div>
                  <h3 className={styles.name}>
                    <Link href={`/shop/${product.slug}`}>{product.name}</Link>
                  </h3>
                  <p className={styles.material}>{product.material}</p>
                  <p className={styles.price}>{formatCatalogPrice(product.price)}</p>
                </figcaption>
              </figure>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
