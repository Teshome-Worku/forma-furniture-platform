import { getAdminCategories } from "@/lib/catalog-admin";
import ui from "../admin-ui.module.css";
import { CategoriesManager } from "./categories-manager";

export const metadata = { title: "Categories | ZED Furniture Admin" };
export const instant = false;

export default async function CategoriesPage() {
  const { data: categories, permissionError } = await getAdminCategories();

  return (
    <section aria-labelledby="categories-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Catalog</p>
          <h1 className={ui.title} id="categories-title">
            Categories
          </h1>
          <p className={ui.subtitle}>
            Manage product categories used in shop filters and product pages.
          </p>
        </div>
      </header>

      {permissionError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>One-time database permission needed</p>
          <p style={{ margin: 0 }}>{permissionError}</p>
        </div>
      ) : null}

      <CategoriesManager categories={categories} />
    </section>
  );
}
