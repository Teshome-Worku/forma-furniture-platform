import type { Metadata } from "next";
import Link from "next/link";
import { WishlistButton } from "@/components/catalog/wishlist-button";
import { Product3DViewerLoader } from "@/components/showroom/product-3d-viewer-loader";
import { formatCatalogPrice, getProductBySlug } from "@/data/products";
import styles from "./three-d-showroom.module.css";

export const metadata: Metadata = {
  title: "3D Experience | FORMA",
  description:
    "Inspect FORMA furniture from every angle in an interactive 3D studio showroom.",
};

export default function ThreeDExperiencePage() {
  const product = getProductBySlug("sculpted-lounge-chair");

  if (!product || !product.model3D) {
    return null;
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Beyond the image · Interactive 3D Showroom</p>
        <div className={styles.headerRow}>
          <h1 className={styles.heading}>Inspect form and proportion in 3D.</h1>
          <p className={styles.intro}>
            Rotate, zoom, and study silhouette, joinery, and textile sheen
            from any perspective in our first interactive showroom piece.
          </p>
        </div>
      </header>

      <section
        className={styles.showroomGrid}
        aria-label="Interactive 3D furniture showroom"
      >
        <div className={styles.viewerColumn}>
          <Product3DViewerLoader
            config={product.model3D}
            productName={product.name}
            fallbackImage={product.image}
            fallbackAlt={product.imageAlt}
            aspectVariant="showroom"
          />
        </div>

        <aside className={styles.infoPanel} aria-label="Showroom piece details">
          <div className={styles.metaRow}>
            <p className={styles.category}>{product.category}</p>
            <p className={styles.availability}>{product.availability}</p>
          </div>

          <h2 className={styles.productName}>{product.name}</h2>

          <p className={styles.price}>{formatCatalogPrice(product.price)}</p>

          <p className={styles.description}>{product.shortDescription}</p>

          <dl className={styles.specs}>
            <div className={styles.specItem}>
              <dt className={styles.specLabel}>Material</dt>
              <dd className={styles.specValue}>{product.material}</dd>
            </div>
            <div className={styles.specItem}>
              <dt className={styles.specLabel}>Finish</dt>
              <dd className={styles.specValue}>{product.finish}</dd>
            </div>
            <div className={styles.specItem}>
              <dt className={styles.specLabel}>Dimensions</dt>
              <dd className={styles.specValue}>{product.dimensions}</dd>
            </div>
            <div className={styles.specItem}>
              <dt className={styles.specLabel}>SKU</dt>
              <dd className={styles.specValue}>{product.sku}</dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <Link className={styles.primaryAction} href={`/shop/${product.slug}`}>
              View product details
            </Link>
            <WishlistButton
              productId={product.id}
              productName={product.name}
              variant="outline"
            />
          </div>

          <div className={styles.noteBox}>
            <p className={styles.noteTitle}>Showroom study note</p>
            <p className={styles.noteText}>
              This interactive study demonstrates FORMA&apos;s lounge chair 3D
              inspection workflow (terracotta upholstery &amp; dark timber frame).
              Catalog prices (ETB) remain demonstration figures.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
