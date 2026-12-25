import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { getCategories, getProducts } from "@/data/catalog.server";
import styles from "./shop.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "Shop Furniture | FORMA",
  description:
    "Explore the full FORMA demonstration catalog of sofas, chairs, solid timber tables, bedroom furniture, storage, and objects.",
};

export default async function ShopPage() {
  const [products, categoryRecords] = await Promise.all([getProducts(), getCategories()]);
  const categories = categoryRecords.map((category) => category.name as import("@/types/catalog").ProductCategory);

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Catalog</p>
        <div className={styles.headerRow}>
          <h1 className={styles.heading}>Shop all furniture</h1>
          <p className={styles.description}>
            Pieces crafted in solid American walnut, European oak, honed stone,
            and natural textiles—demonstration catalog figures shown in ETB.
          </p>
        </div>
      </header>

      <CatalogBrowser products={products} categories={categories} contextLabel="all furniture" />
    </main>
  );
}
