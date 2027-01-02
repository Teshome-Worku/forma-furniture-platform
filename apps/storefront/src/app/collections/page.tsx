import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCollections, getProducts } from "@/data/catalog.server";
import styles from "./collections.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "Collections | ZED Furniture",
  description:
    "Browse ZED Furniture collections by room and purpose: Living Room, Sofas & Seating, Dining, and Bedroom.",
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export default async function CollectionsPage() {
  const [collections, products] = await Promise.all([
    getCollections(),
    getProducts(),
  ]);

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Curated Spaces</p>
            <h1 className={styles.heading}>Shop by room</h1>
          </div>
          <p className={styles.description}>
            Explore furniture curated around how each room feels, gathers, and
            rests — uniting solid timber, stone, and natural textiles.
          </p>
        </div>
      </header>

      <div className={styles.grid}>
        {collections.map((collection, index) => {
          const collectionProducts = products.filter((product) =>
            product.collectionSlugs.includes(collection.slug),
          );
          const previewProducts = collectionProducts.slice(0, 3);

          return (
            <article key={collection.slug} className={styles.card}>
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
                    priority={index < 2}
                    sizes="(max-width: 959px) 92vw, 44vw"
                  />
                  <span className={styles.countPill}>
                    {collectionProducts.length}{" "}
                    {collectionProducts.length === 1 ? "piece" : "pieces"}
                  </span>
                </div>
              </Link>

              <div className={styles.body}>
                <div className={styles.copy}>
                  <h2 className={styles.title}>
                    <Link
                      href={`/collections/${collection.slug}`}
                      className={styles.titleLink}
                    >
                      {collection.name}
                    </Link>
                  </h2>
                  <p className={styles.subtitle}>{collection.subtitle}</p>
                  <p className={styles.descriptionText}>
                    {collection.description}
                  </p>
                </div>

                {previewProducts.length > 0 ? (
                  <div
                    className={styles.previewStrip}
                    aria-label={`Preview pieces in ${collection.name}`}
                  >
                    <div className={styles.previewThumbs}>
                      {previewProducts.map((product) => (
                        <Link
                          key={product.id}
                          href={`/shop/${product.slug}`}
                          className={styles.thumbLink}
                          aria-label={product.name}
                          title={product.name}
                        >
                          <Image
                            src={product.image}
                            alt={product.imageAlt}
                            fill
                            sizes="64px"
                            className={styles.thumbImage}
                          />
                        </Link>
                      ))}
                    </div>

                    <Link
                      className={styles.exploreButton}
                      href={`/collections/${collection.slug}`}
                    >
                      <span>Explore</span>
                      <ArrowRightIcon />
                    </Link>
                  </div>
                ) : (
                  <div className={styles.previewStrip}>
                    <Link
                      className={styles.exploreButton}
                      href={`/collections/${collection.slug}`}
                    >
                      <span>Explore collection</span>
                      <ArrowRightIcon />
                    </Link>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <section className={styles.bottomCta} aria-label="More ways to browse">
        <div className={styles.bottomCopy}>
          <p className={styles.bottomEyebrow}>Looking for a specific piece?</p>
          <p className={styles.bottomText}>
            Browse the full catalog by category, material, finish, or price — or
            inspect supported pieces up close in 3D.
          </p>
        </div>
        <div className={styles.bottomActions}>
          <Link className={styles.primaryAction} href="/shop">
            Shop all furniture
          </Link>
          <Link className={styles.secondaryAction} href="/3d-experience">
            Explore 3D showroom
          </Link>
        </div>
      </section>
    </main>
  );
}
