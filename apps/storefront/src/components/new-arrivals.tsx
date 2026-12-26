import Link from "next/link";
import type { Product } from "@/types/catalog";
import { ProductCard } from "./catalog/product-card";
import styles from "./new-arrivals.module.css";

type NewArrivalsProps = {
  products: Product[];
};

export function NewArrivals({ products }: NewArrivalsProps) {
  if (products.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="new-arrivals-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Recently added</p>
            <h2 className={styles.heading} id="new-arrivals-title">
              New arrivals
            </h2>
          </div>
          <Link className={styles.link} href="/shop">
            Discover all pieces
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3.5 10h12m-5-5 5 5-5 5" />
            </svg>
          </Link>
        </header>

        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              sizes="(max-width: 640px) 44vw, (max-width: 1023px) 46vw, 22vw"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
