import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAdminCategories,
  getAdminCollections,
  getAdminProductById,
} from "@/lib/catalog-admin";
import { getStorefrontUrl, has3DModelSlug } from "@/lib/catalog-types";
import ui from "../../admin-ui.module.css";
import { ProductEditor } from "../product-editor";

export const metadata = { title: "Edit Product | ZED Furniture Admin" };
export const instant = false;

type EditProductPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export default async function EditProductPage({
  params,
  searchParams,
}: EditProductPageProps) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const [productRes, categoriesRes, collectionsRes] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
    getAdminCollections(),
  ]);

  const permissionError =
    productRes.permissionError ||
    categoriesRes.permissionError ||
    collectionsRes.permissionError;

  if (!permissionError && !productRes.data) {
    notFound();
  }

  return (
    <section aria-labelledby="edit-product-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Edit product</p>
          <h1 className={ui.title} id="edit-product-title">
            {productRes.data?.name ?? "Product"}
          </h1>
          <p className={ui.subtitle}>
            {productRes.data
              ? `SKU ${productRes.data.sku} · /shop/${productRes.data.slug}`
              : "Update product details."}
          </p>
        </div>

        <div className={ui.headerActions}>
          {productRes.data && has3DModelSlug(productRes.data.slug) ? (
            <a
              className={ui.secondaryBtn}
              href={getStorefrontUrl(`/3d-experience/${productRes.data.slug}`)}
              target="_blank"
              rel="noreferrer"
            >
              View in 3D ↗
            </a>
          ) : null}
          {productRes.data ? (
            <a
              className={ui.secondaryBtn}
              href={getStorefrontUrl(`/shop/${productRes.data.slug}`)}
              target="_blank"
              rel="noreferrer"
            >
              View on site ↗
            </a>
          ) : null}
          <Link className={ui.secondaryBtn} href="/products">
            Back to list
          </Link>
        </div>
      </header>

      {permissionError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>One-time database permission needed</p>
          <p style={{ margin: 0 }}>{permissionError}</p>
        </div>
      ) : productRes.data ? (
        <ProductEditor
          initialProduct={productRes.data}
          categories={categoriesRes.data}
          collections={collectionsRes.data}
          savedBanner={resolvedSearch.saved === "1"}
        />
      ) : null}
    </section>
  );
}
