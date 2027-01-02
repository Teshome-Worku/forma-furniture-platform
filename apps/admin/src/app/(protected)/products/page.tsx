import Link from "next/link";
import { getAdminCategories, getAdminProducts } from "@/lib/catalog-admin";
import ui from "../admin-ui.module.css";
import { ProductsManager } from "./products-manager";

export const metadata = { title: "Products | ZED Furniture Admin" };
export const instant = false;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[] }>;
}) {
  const [productsRes, categoriesRes, resolvedParams] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
    searchParams,
  ]);

  const rawSaved = resolvedParams.saved;
  const savedFlag = Array.isArray(rawSaved) ? rawSaved[0] : rawSaved;
  const initialMessage =
    savedFlag === "updated"
      ? "Product changes saved successfully."
      : savedFlag === "created"
        ? "New product created successfully."
        : savedFlag === "deleted"
          ? "Product deleted successfully."
          : null;

  const permissionError = productsRes.permissionError || categoriesRes.permissionError;

  return (
    <section aria-labelledby="products-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Catalog</p>
          <h1 className={ui.title} id="products-title">
            Products
          </h1>
          <p className={ui.subtitle}>
            {productsRes.data.length} total pieces — edit prices, availability,
            visibility, images, and finishes.
          </p>
        </div>

        <div className={ui.headerActions}>
          <Link className={ui.primaryBtn} href="/products/new">
            + Add product
          </Link>
        </div>
      </header>

      {permissionError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>One-time database permission needed</p>
          <p style={{ margin: 0 }}>{permissionError}</p>
        </div>
      ) : null}

      <ProductsManager
        products={productsRes.data}
        categories={categoriesRes.data}
        initialMessage={initialMessage}
      />
    </section>
  );
}
