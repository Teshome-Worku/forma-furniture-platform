import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/types/catalog";
import styles from "./featured-collections.module.css";

type FeaturedCollectionsProps = {
  collections: Collection[];
};

const slotClasses = ["item1", "item2", "item3", "item4"] as const;
const desktopSizes = [
  "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 52vw",
  "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 37vw",
  "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 37vw",
  "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 52vw",
] as const;

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.5 14.5 14.5 5.5M7.5 5.5h7v7" />
    </svg>
  );
}

export function FeaturedCollections({ collections }: FeaturedCollectionsProps) {
  if (collections.length === 0) return null;
  return (
    <section className={styles.section} aria-labelledby="collections-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <div>
            <p className={styles.eyebrow}>Collections</p>
            <h2 className={styles.heading} id="collections-title">
              Explore by collection
            </h2>
          </div>
          <p className={styles.description}>
            Discover pieces for every corner of your home.
          </p>
        </header>

        <div className={styles.grid}>
          {collections.map((collection, index) => (
            <article
              className={`${styles.collection} ${styles[slotClasses[index] ?? "item1"]}`}
              key={collection.slug}
            >
              <Link
                className={styles.cardLink}
                href={`/collections/${collection.slug}`}
              >
                <figure className={styles.figure}>
                  <div
                    className={`${styles.imageFrame} ${
                      collection.orientation === "portrait"
                        ? styles.portraitFrame
                        : styles.landscapeFrame
                    }`}
                  >
                    <Image
                      className={styles.image}
                      src={collection.image}
                      alt={collection.imageAlt}
                      fill
                      sizes={desktopSizes[index] ?? desktopSizes[0]}
                    />
                  </div>
                  <figcaption className={styles.caption}>
                    <div className={styles.captionText}>
                      <h3 className={styles.title}>{collection.name}</h3>
                      <p className={styles.subtitle}>{collection.subtitle}</p>
                    </div>
                    <span className={styles.arrow} aria-hidden="true">
                      <ArrowUpRightIcon />
                    </span>
                  </figcaption>
                </figure>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
