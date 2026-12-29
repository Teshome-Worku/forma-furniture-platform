import Link from "next/link";
import { getAdminOverviewData } from "@/lib/catalog-admin";
import { formatEtb, resolveAdminImageUrl } from "@/lib/catalog-types";
import ui from "../admin-ui.module.css";

export const metadata = { title: "Overview | FORMA Admin" };
export const instant = false;

export default async function DashboardPage() {
  const { stats, recentProducts, permissionError } = await getAdminOverviewData();

  return (
    <section aria-labelledby="dashboard-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Workspace</p>
          <h1 className={ui.title} id="dashboard-title">
            Overview
          </h1>
          <p className={ui.subtitle}>
            Manage FORMA products, collections, categories, pricing, and availability.
          </p>
        </div>

        <div className={ui.headerActions}>
          <Link className={ui.secondaryBtn} href="/collections">
            Collections
          </Link>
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

      <div className={ui.statsGrid}>
        <article className={ui.statCard}>
          <p className={ui.statLabel}>Total products</p>
          <p className={ui.statValue}>{stats.totalProducts}</p>
          <p className={ui.statMeta}>
            {stats.publishedProducts} published · {stats.hiddenProducts} hidden
          </p>
        </article>

        <article className={ui.statCard}>
          <p className={ui.statLabel}>Availability</p>
          <p className={ui.statValue}>{stats.inStockProducts}</p>
          <p className={ui.statMeta}>
            {stats.onRequestProducts} on request · {stats.soldOutProducts} sold out
          </p>
        </article>

        <article className={ui.statCard}>
          <p className={ui.statLabel}>Collections</p>
          <p className={ui.statValue}>{stats.totalCollections}</p>
          <p className={ui.statMeta}>{stats.publishedCollections} published rooms</p>
        </article>

        <article className={ui.statCard}>
          <p className={ui.statLabel}>Categories</p>
          <p className={ui.statValue}>{stats.totalCategories}</p>
          <p className={ui.statMeta}>
            {stats.featuredProducts} featured · {stats.newArrivals} new arrivals
          </p>
        </article>
      </div>

      <section className={ui.card} aria-labelledby="recent-products-title">
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle} id="recent-products-title">
            Recently updated products
          </h2>
          <Link className={ui.secondaryBtn} href="/products">
            View all products
          </Link>
        </div>

        {recentProducts.length === 0 ? (
          <p className={ui.emptyState}>
            {permissionError
              ? "Grant service_role permissions above to view and edit catalog items."
              : "No products yet. Click “Add product” to create your first piece."}
          </p>
        ) : (
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {recentProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className={ui.productCell}>
                        {product.primaryImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            className={ui.thumb}
                            src={resolveAdminImageUrl(product.primaryImageUrl)}
                            alt={product.primaryImageAlt}
                          />
                        ) : (
                          <div className={ui.thumb} />
                        )}
                        <div>
                          <Link
                            href={`/products/${product.id}`}
                            className={ui.productName}
                          >
                            {product.name}
                          </Link>
                          <p className={ui.productMeta}>{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td>{product.categoryName}</td>
                    <td className={ui.tabular}>{formatEtb(product.priceEtb)}</td>
                    <td>
                      <span
                        className={`${ui.pill} ${
                          product.availability === "In Stock"
                            ? ui.pillGreen
                            : product.availability === "On Request"
                              ? ui.pillAmber
                              : ui.pillMuted
                        }`}
                      >
                        {product.availability}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${ui.pill} ${
                          product.isPublished ? ui.pillGreen : ui.pillMuted
                        }`}
                      >
                        {product.isPublished ? "Published" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <Link className={ui.smallBtn} href={`/products/${product.id}`}>
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
