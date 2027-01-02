import { getAdminCollections } from "@/lib/catalog-admin";
import ui from "../admin-ui.module.css";
import { CollectionsManager } from "./collections-manager";

export const metadata = { title: "Collections | ZED Furniture Admin" };
export const instant = false;

export default async function CollectionsPage() {
  const { data: collections, permissionError } = await getAdminCollections();

  return (
    <section aria-labelledby="collections-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Curated spaces</p>
          <h1 className={ui.title} id="collections-title">
            Collections
          </h1>
          <p className={ui.subtitle}>
            Organize room-by-room furniture collections shown on the storefront.
          </p>
        </div>
      </header>

      {permissionError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>One-time database permission needed</p>
          <p style={{ margin: 0 }}>{permissionError}</p>
        </div>
      ) : null}

      <CollectionsManager collections={collections} />
    </section>
  );
}
