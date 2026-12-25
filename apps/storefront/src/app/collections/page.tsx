import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCollections, getProducts } from "@/data/catalog.server";
import styles from "./collections.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "Collections | FORMA",
  description:
    "Browse FORMA furniture collections by room and purpose: Living Room, Sofas & Seating, Dining, and Bedroom.",
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export default async function CollectionsPage() {
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Curated Spaces</p>
        <div className={styles.headerRow}>
          <h1 className={styles.heading}>Collections</h1>
          <p className={styles.description}>
            Room-by-room furniture studies uniting solid timber, natural stone,
            and breathable textiles.
          </p>
        </div>
      </header>

      <div className={styles.list}>
        {collections.map((collection, index) => {
          const pieceCount = products.filter((product) => product.collectionSlugs.includes(collection.slug)).length;
          const isReversed = index % 2 === 1;

          return (
            <article
              key={collection.slug}
              className={`${styles.row} ${isReversed ? styles.rowReversed : ""}`}
            >
              <Link
                href={`/collections/${collection.slug}`}
                className={styles.mediaLink}
                aria-label={`Explore ${collection.name} collection`}
              >
                <div className={styles.imageFrame}>
                  <Image
                    className={styles.image}
                    src={collection.image}
                    alt={collection.imageAlt}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 959px) 92vw, 52vw"
                  />
                </div>
              </Link>

              <div className={styles.copy}>
                <p className={styles.count}>{pieceCount} pieces</p>
                <h2 className={styles.title}>{collection.name}</h2>
                <p className={styles.subtitle}>{collection.subtitle}</p>
                <p className={styles.body}>{collection.description}</p>
                <Link
                  className={styles.exploreLink}
                  href={`/collections/${collection.slug}`}
                >
                  Explore collection
                  <ArrowRightIcon />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
