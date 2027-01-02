import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductMediaShowcase } from "@/components/catalog/product-media-showcase";
import { ProductPurchaseControls } from "@/components/catalog/product-purchase-controls";
import {
  getCollectionBySlug,
  getProductBySlug,
  getRelatedProducts,
} from "@/data/catalog.server";
import { formatCatalogPrice } from "@/data/products";
import styles from "./product-detail.module.css";

export const instant = false;

type ProductPageProps = {
  params: Promise<{ slug: string }>;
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

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found | ZED Furniture",
    };
  }

  return {
    title: `${product.name} | ZED Furniture`,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [relatedProducts, primaryCollection] = await Promise.all([
    getRelatedProducts(product, 4),
    getCollectionBySlug(product.collectionSlugs[0] ?? ""),
  ]);
  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";

  const availabilityClass = isSoldOut
    ? styles.statusSoldOut
    : isOnRequest
      ? styles.statusOnRequest
      : styles.statusInStock;

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link className={styles.breadcrumbLink} href="/shop">
          Shop
        </Link>
        {primaryCollection ? (
          <>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              /
            </span>
            <Link
              className={styles.breadcrumbLink}
              href={`/collections/${primaryCollection.slug}`}
            >
              {primaryCollection.name}
            </Link>
          </>
        ) : null}
        <span className={styles.breadcrumbSep} aria-hidden="true">
          /
        </span>
        <span className={styles.breadcrumbCurrent}>{product.name}</span>
      </nav>

      <div className={styles.mainGrid}>
        <div className={styles.galleryColumn}>
          <div className={styles.mediaCard}>
            <ProductMediaShowcase
              images={product.images}
              productName={product.name}
              fallbackImage={product.image}
              fallbackAlt={product.imageAlt}
              model3D={product.model3D}
            />
          </div>
        </div>

        <div className={styles.detailsColumn}>
          <div className={styles.metaRow}>
            <p className={styles.category}>{product.category}</p>
            <span className={`${styles.availability} ${availabilityClass}`}>
              {product.availability}
            </span>
          </div>

          <h1 className={styles.title}>{product.name}</h1>

          <div className={styles.priceRow}>
            <span className={styles.price}>
              {formatCatalogPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price ? (
              <span className={styles.originalPrice}>
                <span className={styles.visuallyHidden}>Original price: </span>
                {formatCatalogPrice(product.originalPrice)}
              </span>
            ) : null}
            {product.newArrival ? (
              <span className={styles.newPill}>New Arrival</span>
            ) : null}
          </div>

          <p className={styles.description}>{product.fullDescription}</p>

          <ProductPurchaseControls product={product} />

          <section className={styles.specsCard} aria-label="Specifications">
            <h2 className={styles.specsHeading}>Specifications</h2>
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
                <dd className={`${styles.specValue} ${styles.skuValue}`}>
                  {product.sku}
                </dd>
              </div>
            </dl>
          </section>

          {product.model3D ? (
            <div className={styles.viewerCard}>
              <div className={styles.viewerHeader}>
                <span className={styles.viewerIcon} aria-hidden="true">
                  <CubeIcon />
                </span>
                <div>
                  <p className={styles.viewerEyebrow}>3D showroom available</p>
                  <p className={styles.viewerText}>
                    Rotate and inspect this piece from every angle above or open
                    the full interactive showroom view.
                  </p>
                </div>
              </div>
              <Link
                className={styles.viewerLink}
                href={`/3d-experience/${product.slug}`}
              >
                <span>Open in 3D showroom</span>
                <ArrowRightIcon />
              </Link>
            </div>
          ) : (
            <div className={styles.viewerNotice}>
              <p className={styles.viewerEyebrowMuted}>Studio photography</p>
              <p className={styles.viewerText}>
                High-resolution studio photography is shown for this piece.
                Interactive 3D inspection is not yet available.
              </p>
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 ? (
        <section
          className={styles.relatedSection}
          aria-labelledby="related-products-title"
        >
          <div className={styles.relatedHeader}>
            <div>
              <p className={styles.eyebrow}>Related Pieces</p>
              <h2 className={styles.relatedHeading} id="related-products-title">
                From the collection
              </h2>
            </div>
            <Link className={styles.backToShop} href="/shop">
              <span>View all</span>
              <ArrowRightIcon />
            </Link>
          </div>

          <div className={styles.relatedGrid}>
            {relatedProducts.map((related) => (
              <ProductCard
                key={related.id}
                product={related}
                sizes="(max-width: 640px) 46vw, (max-width: 1023px) 46vw, 22vw"
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
