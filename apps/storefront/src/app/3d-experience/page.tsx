import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { get3DEnabledProducts } from "@/data/catalog.server";
import { formatCatalogPrice } from "@/data/products";
import styles from "./three-d-landing.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "3D Experience Showroom | FORMA",
  description:
    "Explore FORMA furniture pieces available for interactive 3D studio inspection.",
};

export default async function ThreeDShowroomLandingPage() {
  const showroomProducts = await get3DEnabledProducts();

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>
          Beyond the image · Interactive 3D Showroom
        </p>
        <div className={styles.headerRow}>
          <h1 className={styles.heading}>
            Inspect form and proportion in 3D.
          </h1>
          <p className={styles.intro}>
            Rotate silhouettes, study joinery from every angle, and examine
            proportions before visiting the product specification page.
          </p>
        </div>
      </header>

      {showroomProducts.length === 0 ? (
        <section className={styles.emptyState} aria-label="Showroom unavailable">
          <h2 className={styles.emptyHeading}>
            Showroom models are currently being prepared.
          </h2>
          <p className={styles.emptyText}>
            Browse our full collection in the meantime to explore dimensions,
            materials, and studio photography.
          </p>
          <Link className={styles.primaryAction} href="/shop">
            Explore all furniture
          </Link>
        </section>
      ) : showroomProducts.length === 1 ? (
        (() => {
          const featured = showroomProducts[0];
          const isSoldOut = featured.availability === "Sold Out";
          const isOnRequest = featured.availability === "On Request";

          return (
            <section
              className={styles.featuredSection}
              aria-label="Featured 3D showroom piece"
            >
              <article className={styles.featuredCard}>
                <Link
                  href={`/3d-experience/${featured.slug}`}
                  className={styles.featuredMedia}
                  aria-label={`Explore ${featured.name} in 3D`}
                >
                  <div className={styles.featuredFrame}>
                    <Image
                      src={featured.image}
                      alt={featured.imageAlt}
                      fill
                      priority
                      sizes="(max-width: 1023px) 92vw, 52vw"
                      className={styles.featuredImage}
                    />
                  </div>
                </Link>

                <div className={styles.featuredContent}>
                  <div className={styles.metaRow}>
                    <p className={styles.category}>{featured.category}</p>
                    <p
                      className={`${styles.availability} ${
                        isSoldOut
                          ? styles.soldOutText
                          : isOnRequest
                            ? styles.onRequestText
                            : styles.inStockText
                      }`}
                    >
                      {featured.availability}
                    </p>
                  </div>

                  <h2 className={styles.pieceHeading}>
                    <Link
                      href={`/3d-experience/${featured.slug}`}
                      className={styles.pieceLink}
                    >
                      {featured.name}
                    </Link>
                  </h2>

                  <div className={styles.priceRow}>
                    <span className={styles.price}>
                      {formatCatalogPrice(featured.price)}
                    </span>
                    {featured.originalPrice ? (
                      <span className={styles.originalPrice}>
                        <span className={styles.visuallyHidden}>
                          Original price:{" "}
                        </span>
                        {formatCatalogPrice(featured.originalPrice)}
                      </span>
                    ) : null}
                  </div>

                  <p className={styles.description}>
                    {featured.shortDescription}
                  </p>

                  <p className={styles.materialLine}>
                    <span className={styles.materialLabel}>Material</span>
                    {featured.material}
                  </p>

                  <div className={styles.actions}>
                    <Link
                      className={styles.primaryAction}
                      href={`/3d-experience/${featured.slug}`}
                    >
                      Explore in 3D
                    </Link>
                    <Link
                      className={styles.secondaryLink}
                      href={`/shop/${featured.slug}`}
                    >
                      View product details
                    </Link>
                  </div>

                  <p className={styles.showroomNote}>
                    First showroom study now available in interactive 3D. More
                    catalog pieces are being prepared and will appear here as
                    models are completed.
                  </p>
                </div>
              </article>
            </section>
          );
        })()
      ) : (
        <section className={styles.gridSection} aria-label="3D showroom catalog">
          <div className={styles.grid}>
            {showroomProducts.map((product) => {
              const isSoldOut = product.availability === "Sold Out";
              const isOnRequest = product.availability === "On Request";

              return (
                <article key={product.id} className={styles.card}>
                  <Link
                    href={`/3d-experience/${product.slug}`}
                    className={styles.cardMedia}
                    aria-label={`Explore ${product.name} in 3D`}
                  >
                    <div className={styles.cardFrame}>
                      <Image
                        src={product.image}
                        alt={product.imageAlt}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1023px) 46vw, 28vw"
                        className={styles.featuredImage}
                      />
                    </div>
                  </Link>

                  <div className={styles.cardBody}>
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

                    <h2 className={styles.cardHeading}>
                      <Link
                        href={`/3d-experience/${product.slug}`}
                        className={styles.pieceLink}
                      >
                        {product.name}
                      </Link>
                    </h2>

                    <div className={styles.cardPriceRow}>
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

                    <div className={styles.cardActions}>
                      <Link
                        className={styles.primaryAction}
                        href={`/3d-experience/${product.slug}`}
                      >
                        Explore in 3D
                      </Link>
                      <Link
                        className={styles.secondaryLink}
                        href={`/shop/${product.slug}`}
                      >
                        View product details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
