import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { getCategories, getCollectionBySlug, getProductsByCollection } from "@/data/catalog.server";
import styles from "./collection-detail.module.css";

export const instant = false;

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    return {
      title: "Collection not found | ZED Furniture",
    };
  }

  return {
    title: `${collection.name} Collection | ZED Furniture`,
    description: collection.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: CollectionPageProps) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  const [products, categoryRecords] = await Promise.all([
    getProductsByCollection(collection.slug),
    getCategories(),
  ]);

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/collections" className={styles.breadcrumbLink}>
          Collections
        </Link>
        <span aria-hidden="true">/</span>
        <span>{collection.name}</span>
      </nav>

      <header className={styles.hero}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Collection · {products.length} pieces</p>
          <h1 className={styles.heading}>{collection.name}</h1>
          <p className={styles.subtitle}>{collection.subtitle}</p>
          <p className={styles.intro}>{collection.editorialIntro}</p>
        </div>

        <div className={styles.imageFrame}>
          <Image
            className={styles.image}
            src={collection.image}
            alt={collection.imageAlt}
            fill
            priority
            sizes="(max-width: 959px) 92vw, 54vw"
          />
        </div>
      </header>

      <section className={styles.catalog} aria-label={`${collection.name} pieces`}>
        <CatalogBrowser
          products={products}
          categories={categoryRecords.map((category) => category.name as import("@/types/catalog").ProductCategory)}
          contextLabel={collection.name.toLowerCase()}
        />
      </section>
    </main>
  );
}
