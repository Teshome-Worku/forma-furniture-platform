import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WishlistButton } from "@/components/catalog/wishlist-button";
import { Product3DViewerLoader } from "@/components/showroom/product-3d-viewer-loader";
import { ShowroomPieceSwitcher } from "@/components/showroom/showroom-piece-switcher";
import {
  formatCatalogPrice,
  get3DEnabledProducts,
  getProductBySlug,
  isProductWith3D,
} from "@/data/products";
import styles from "../three-d-showroom.module.css";

type ThreeDProductPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return get3DEnabledProducts().map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ThreeDProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product || !isProductWith3D(product)) {
    return {
      title: "3D View Unavailable | FORMA",
    };
  }

  return {
    title: `${product.name} · 3D Experience | FORMA`,
    description: product.shortDescription,
  };
}

export default async function ThreeDProductPage({
  params,
}: ThreeDProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product || !isProductWith3D(product)) {
    notFound();
  }

  const showroomProducts = get3DEnabledProducts();
  const isSoldOut = product.availability === "Sold Out";
  const isOnRequest = product.availability === "On Request";

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link className={styles.breadcrumbLink} href="/3d-experience">
          3D Experience
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <header className={styles.header}>
        <p className={styles.eyebrow}>
          Beyond the image · Interactive 3D Showroom
        </p>
        <div className={styles.headerRow}>
          <h1 className={styles.heading}>{product.name}</h1>
          <p className={styles.intro}>{product.shortDescription}</p>
        </div>
      </header>

      <section
        className={styles.showroomGrid}
        aria-label={`Interactive 3D viewer and specifications for ${product.name}`}
      >
        <div className={styles.viewerColumn}>
          <Product3DViewerLoader
            key={product.slug}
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

          {product.model3D.variants && product.model3D.variants.length > 0 ? (
            <div className={styles.variantsBox}>
              <p className={styles.specLabel}>Documented studio variants</p>
              <ul className={styles.variantList}>
                {product.model3D.variants.map((variant) => (
                  <li key={variant.id} className={styles.variantChip}>
                    {variant.swatchHex ? (
                      <span
                        className={styles.variantDot}
                        style={{ backgroundColor: variant.swatchHex }}
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{variant.label}</span>
                  </li>
                ))}
              </ul>
              <p className={styles.variantNote}>
                The studio model currently displays a single preset material;
                live 3D finish switching will be added in a future update.
              </p>
            </div>
          ) : null}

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
            <p className={styles.noteTitle}>Showroom inspection note</p>
            <p className={styles.noteText}>
              Inspect form and proportions from every angle before reviewing
              available finishes and bag options on the product page. Catalog
              prices (ETB) remain demonstration figures.
            </p>
          </div>
        </aside>
      </section>

      <ShowroomPieceSwitcher
        products={showroomProducts}
        activeSlug={product.slug}
      />
    </main>
  );
}
