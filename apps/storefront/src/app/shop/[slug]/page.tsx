import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductMediaShowcase } from "@/components/catalog/product-media-showcase";
import { ProductPurchaseControls } from "@/components/catalog/product-purchase-controls";
import { getCollectionBySlug } from "@/data/collections";
import {
  formatCatalogPrice,
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/data/products";
import styles from "./product-detail.module.css";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllProducts().map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found | FORMA",
    };
  }

  return {
    title: `${product.name} | FORMA`,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = getRelatedProducts(product, 4);
  const primaryCollectionSlug = product.collectionSlugs[0];
  const primaryCollection = primaryCollectionSlug
    ? getCollectionBySlug(primaryCollectionSlug)
    : undefined;

  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link className={styles.breadcrumbLink} href="/shop">
          Shop
        </Link>
        {primaryCollection ? (
          <>
            <span aria-hidden="true">/</span>
            <Link
              className={styles.breadcrumbLink}
              href={`/collections/${primaryCollection.slug}`}
            >
              {primaryCollection.name}
            </Link>
          </>
        ) : null}
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className={styles.mainGrid}>
        <div className={styles.galleryColumn}>
          <ProductMediaShowcase
            images={product.images}
            productName={product.name}
            fallbackImage={product.image}
            fallbackAlt={product.imageAlt}
            model3D={product.model3D}
          />
        </div>

        <div className={styles.detailsColumn}>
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

          <h1 className={styles.title}>{product.name}</h1>

          <div className={styles.priceRow}>
            <span className={styles.price}>
              {formatCatalogPrice(product.price)}
            </span>
            {product.originalPrice ? (
              <span className={styles.originalPrice}>
                <span className={styles.visuallyHidden}>Original price: </span>
                {formatCatalogPrice(product.originalPrice)}
              </span>
            ) : null}
          </div>

          <p className={styles.description}>{product.fullDescription}</p>

          <ProductPurchaseControls product={product} />

          <dl className={styles.specs}>
            <div className={styles.specItem}>
              <dt className={styles.specLabel}>Material &amp; finish</dt>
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

          <div className={styles.viewerNotice}>
            <p className={styles.viewerEyebrow}>
              {product.model3D
                ? "3D showroom available"
                : "3D visualization"}
            </p>
            <p className={styles.viewerText}>
              {product.model3D
                ? "Inspect this piece from every angle in interactive 3D above or open the dedicated showroom view."
                : "Static studio photography is currently shown; interactive 3D inspection is not yet available for this piece."}
            </p>
            {product.model3D ? (
              <Link
                className={styles.viewerLink}
                href={`/3d-experience/${product.slug}`}
              >
                View in 3D
              </Link>
            ) : null}
          </div>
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
              View all furniture
            </Link>
          </div>

          <div className={styles.relatedGrid}>
            {relatedProducts.map((related) => (
              <ProductCard
                key={related.id}
                product={related}
                sizes="(max-width: 640px) 92vw, (max-width: 1023px) 46vw, 22vw"
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
