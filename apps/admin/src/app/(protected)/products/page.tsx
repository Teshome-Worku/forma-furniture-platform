import Link from "next/link";
import { getAdminCategories, getAdminProducts } from "@/lib/catalog-admin";
import ui from "../admin-ui.module.css";
import { ProductsManager } from "./products-manager";

export const metadata = { title: "Products | FORMA Admin" };
export const instant = false;

export default async function ProductsPage() {
  const [productsRes, categoriesRes] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);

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
      />
    </section>
  );
}
