import Link from "next/link";
import type { Collection, CollectionSlug } from "@/types/catalog";
import styles from "./featured-collections.module.css";

type FeaturedCollectionsProps = {
  collections: Collection[];
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function CollectionIcon({ slug }: { slug: CollectionSlug }) {
  switch (slug) {
    case "living-room":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 11.5V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2.5" />
          <path d="M3 13a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.5H3V13Z" />
          <path d="M5.5 16.5v2M18.5 16.5v2" />
        </svg>
      );
    case "sofas-seating":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6.5 10.5V7.5a2.5 2.5 0 0 1 2.5-2.5h6a2.5 2.5 0 0 1 2.5 2.5v3" />
          <path d="M4.5 11.5a1.5 1.5 0 0 1 3 0V14h9v-2.5a1.5 1.5 0 0 1 3 0V17h-15v-5.5Z" />
          <path d="M6.5 17v2.5M17.5 17v2.5" />
        </svg>
      );
    case "dining":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3.5 10.5h17" />
          <path d="M6.5 10.5v8M17.5 10.5v8" />
          <path d="M8.5 7.5h7M12 7.5v3" />
          <path d="M4.5 14h2M17.5 14h2" />
        </svg>
      );
    case "bedroom":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3.5 17.5V7.5M20.5 17.5V12a2 2 0 0 0-2-2h-7v3.5" />
          <path d="M3.5 13.5h17" />
          <path d="M6.5 11a1.5 1.5 0 0 1 3 0v2.5h-3V11Z" />
          <path d="M3.5 17.5h17M3.5 17.5v1.5M20.5 17.5v1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
        </svg>
      );
  }
}

export function FeaturedCollections({ collections }: FeaturedCollectionsProps) {
  if (collections.length === 0) return null;

  return (
    <section
      className={styles.section}
      id="collections"
      aria-labelledby="collections-title"
    >
      <div className={styles.inner}>
        <header className={styles.intro}>
          <div className={styles.introCopy}>
            <p className={styles.eyebrow}>Collections</p>
            <h2 className={styles.heading} id="collections-title">
              Explore by collection
            </h2>
            <p className={styles.description}>
              Discover pieces for every corner of your home.
            </p>
          </div>

          <Link className={styles.viewAll} href="/collections">
            All collections
            <ArrowRightIcon />
          </Link>
        </header>

        <ul className={styles.grid}>
          {collections.map((collection) => (
            <li className={styles.item} key={collection.slug}>
              <Link
                className={styles.cardLink}
                href={`/collections/${collection.slug}`}
              >
                <span className={styles.iconWrap} aria-hidden="true">
                  <CollectionIcon slug={collection.slug} />
                </span>
                <span className={styles.title}>{collection.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
