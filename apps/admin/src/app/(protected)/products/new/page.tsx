import Link from "next/link";
import {
  getAdminCategories,
  getAdminCollections,
  getAdminProducts,
} from "@/lib/catalog-admin";
import ui from "../../admin-ui.module.css";
import { ProductEditor } from "../product-editor";

export const metadata = { title: "Add Product | ZED Furniture Admin" };
export const instant = false;

export default async function NewProductPage() {
  const [categoriesRes, collectionsRes, productsRes] = await Promise.all([
    getAdminCategories(),
    getAdminCollections(),
    getAdminProducts(),
  ]);

  const maxReleaseOrder = productsRes.data.reduce(
    (max, product) => Math.max(max, product.releasedOrder),
    0,
  );
  const nextReleaseOrder = maxReleaseOrder + 1;

  const permissionError =
    categoriesRes.permissionError ||
    collectionsRes.permissionError ||
    productsRes.permissionError;

  return (
    <section aria-labelledby="new-product-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Catalog</p>
          <h1 className={ui.title} id="new-product-title">
            Add product
          </h1>
          <p className={ui.subtitle}>
            Create a new furniture piece with pricing, images, finishes, and room assignments.
          </p>
        </div>
        <Link className={ui.secondaryBtn} href="/products">
          Cancel
        </Link>
      </header>

      {permissionError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>One-time database permission needed</p>
          <p style={{ margin: 0 }}>{permissionError}</p>
        </div>
      ) : null}

      <ProductEditor
        categories={categoriesRes.data}
        collections={collectionsRes.data}
        defaultReleasedOrder={nextReleaseOrder}
      />
    </section>
  );
}
