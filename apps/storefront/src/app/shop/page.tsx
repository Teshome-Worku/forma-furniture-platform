import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { getCategories, getProducts } from "@/data/catalog.server";
import styles from "./shop.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "Shop Furniture | ZED Furniture",
  description:
    "Browse ZED Furniture by category, material, finish, availability, and price.",
};

type ShopPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [products, categoryRecords, resolvedParams] = await Promise.all([
    getProducts(),
    getCategories(),
    searchParams,
  ]);
  const categories = categoryRecords.map(
    (category) => category.name as import("@/types/catalog").ProductCategory,
  );
  const rawQuery = resolvedParams.q;
  const initialSearchQuery = Array.isArray(rawQuery)
    ? (rawQuery[0] ?? "")
    : (rawQuery ?? "");

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerRow}>
          <div>
            <p className={styles.eyebrow}>Catalog</p>
            <h1 className={styles.heading}>Shop all furniture</h1>
          </div>
          <p className={styles.description}>
            Thoughtfully crafted pieces in solid walnut, natural oak, woven
            bouclé, and stone.
          </p>
        </div>
      </header>

      <CatalogBrowser
        key={initialSearchQuery}
        products={products}
        categories={categories}
        contextLabel="all furniture"
        initialSearchQuery={initialSearchQuery}
      />
    </main>
  );
}
