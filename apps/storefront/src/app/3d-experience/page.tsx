import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { get3DEnabledProducts } from "@/data/catalog.server";
import { formatCatalogPrice } from "@/data/products";
import type { ProductAvailability } from "@/types/catalog";
import styles from "./three-d-landing.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "3D Experience Showroom | ZED Furniture",
  description:
    "Explore ZED Furniture pieces available for interactive 3D studio inspection.",
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function CubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </svg>
  );
}

function RotateIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12a9 9 0 0 1 15.3-6.4L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15.3 6.4L3 16" />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5M11 8v6M8 11h6" />
    </svg>
  );
}

function getAvailabilityClass(availability: ProductAvailability) {
  if (availability === "In Stock") return styles.statusInStock;
  if (availability === "On Request") return styles.statusOnRequest;
  return styles.statusSoldOut;
}

export default async function ThreeDShowroomLandingPage() {
  const showroomProducts = await get3DEnabledProducts();
  const isTwoPieces = showroomProducts.length === 2;

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>
              Beyond the image · Interactive 3D Showroom
            </p>
            <h1 className={styles.heading}>
              Inspect form and proportion in 3D.
            </h1>
          </div>

          <p className={styles.intro}>
            Rotate silhouettes, examine joinery from every angle, and inspect
            proportions before visiting the product detail page.
          </p>
        </div>

        <ul className={styles.capabilities} aria-label="Showroom capabilities">
          <li className={styles.capabilityItem}>
            <RotateIcon />
            <span>360° orbit</span>
          </li>
          <li className={styles.capabilityItem}>
            <ZoomIcon />
            <span>Zoom to detail</span>
          </li>
          <li className={styles.capabilityItem}>
            <CubeIcon />
            <span>True proportion</span>
          </li>
        </ul>
      </header>

      {showroomProducts.length === 0 ? (
        <section className={styles.emptyState} aria-label="Showroom unavailable">
          <h2 className={styles.emptyHeading}>
            Showroom models are currently being prepared.
          </h2>
          <p className={styles.emptyText}>
            Browse our full catalog in the meantime to explore dimensions,
            materials, and studio photography.
          </p>
          <Link className={styles.primaryAction} href="/shop">
            Explore all furniture
          </Link>
        </section>
      ) : (
        <section className={styles.gridSection} aria-label="3D showroom catalog">
          <div
            className={
              showroomProducts.length === 1
                ? styles.singleGrid
                : isTwoPieces
                  ? styles.gridTwo
                  : styles.gridThree
            }
          >
            {showroomProducts.map((product, index) => (
              <article
                key={product.id}
                className={`${styles.card} ${
                  showroomProducts.length === 1 ? styles.featuredCard : ""
                }`}
              >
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
                      priority={index < 2}
                      sizes={
                        showroomProducts.length === 1
                          ? "(max-width: 1023px) 92vw, 50vw"
                          : isTwoPieces
                            ? "(max-width: 959px) 92vw, 44vw"
                            : "(max-width: 640px) 92vw, (max-width: 1023px) 46vw, 28vw"
                      }
                      className={styles.cardImage}
                    />
                    <span className={styles.viewerBadge}>
                      <CubeIcon />
                      <span>Interactive 3D</span>
                    </span>
                  </div>
                </Link>

                <div className={styles.cardBody}>
                  <div className={styles.metaRow}>
                    <p className={styles.category}>{product.category}</p>
                    <span
                      className={`${styles.availability} ${getAvailabilityClass(
                        product.availability,
                      )}`}
                    >
                      {product.availability}
                    </span>
                  </div>

                  <h2 className={styles.cardHeading}>
                    <Link
                      href={`/3d-experience/${product.slug}`}
                      className={styles.pieceLink}
                    >
                      {product.name}
                    </Link>
                  </h2>

                  <p className={styles.description}>
                    {product.shortDescription}
                  </p>

                  <p className={styles.materialLine}>{product.material}</p>

                  <div className={styles.cardFooter}>
                    <div className={styles.priceRow}>
                      <span className={styles.price}>
                        {formatCatalogPrice(product.price)}
                      </span>
                      {product.originalPrice &&
                      product.originalPrice > product.price ? (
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
                        <span>Explore in 3D</span>
                        <ArrowRightIcon />
                      </Link>
                      <Link
                        className={styles.secondaryLink}
                        href={`/shop/${product.slug}`}
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className={styles.bottomBanner} aria-label="More furniture">
        <div className={styles.bottomCopy}>
          <p className={styles.bottomHeading}>
            More pieces are being prepared for 3D.
          </p>
          <p className={styles.bottomText}>
            Only verified, product-matched 3D models are shown here. Browse the
            full catalog for studio photography and specifications of every
            piece.
          </p>
        </div>
        <Link className={styles.bannerButton} href="/shop">
          <span>Shop all furniture</span>
          <ArrowRightIcon />
        </Link>
      </section>
    </main>
  );
}
