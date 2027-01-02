import Link from "next/link";
import { getAdminOverviewData } from "@/lib/catalog-admin";
import { formatEtb, resolveAdminImageUrl } from "@/lib/catalog-types";
import ui from "../admin-ui.module.css";
import {
  AvailabilityDonutChart,
  CategoryBarChart,
  PriceDistributionChart,
} from "./dashboard-charts";
import styles from "./dashboard.module.css";

export const metadata = { title: "Overview | ZED Furniture Admin" };
export const instant = false;

export default async function DashboardPage() {
  const { stats, recentProducts, analytics, permissionError } =
    await getAdminOverviewData();

  const maxCollectionCount = Math.max(
    1,
    ...analytics.collectionBreakdown.map((item) => item.count),
  );

  return (
    <section aria-labelledby="dashboard-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Workspace</p>
          <h1 className={ui.title} id="dashboard-title">
            Overview
          </h1>
          <p className={ui.subtitle}>
            Catalog performance, stock distribution, pricing tiers, and recent updates.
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
          <p className={ui.statLabel}>In stock</p>
          <p className={ui.statValue}>{stats.inStockProducts}</p>
          <p className={ui.statMeta}>
            {stats.onRequestProducts} on request · {stats.soldOutProducts} sold out
          </p>
        </article>

        <article className={ui.statCard}>
          <p className={ui.statLabel}>Catalog value</p>
          <p className={ui.statValue} style={{ fontSize: "1.85rem" }}>
            {formatEtb(analytics.totalCatalogValueEtb)}
          </p>
          <p className={ui.statMeta}>
            Avg {formatEtb(analytics.averagePriceEtb)} per piece
          </p>
        </article>

        <article className={ui.statCard}>
          <p className={ui.statLabel}>Audience &amp; team</p>
          <p className={ui.statValue}>{analytics.subscriberCount}</p>
          <p className={ui.statMeta}>
            Newsletter {analytics.subscriberCount === 1 ? "subscriber" : "subscribers"} ·{" "}
            {analytics.teamCount} {analytics.teamCount === 1 ? "admin" : "admins"}
          </p>
        </article>
      </div>

      <div className={styles.chartsRowPrimary}>
        <CategoryBarChart data={analytics.categoryBreakdown} />
        <AvailabilityDonutChart
          segments={analytics.availabilityBreakdown}
          totalProducts={stats.totalProducts}
        />
      </div>

      <div className={styles.chartsRowSecondary}>
        <PriceDistributionChart
          buckets={analytics.priceBuckets}
          averagePriceEtb={analytics.averagePriceEtb}
        />

        <article className={styles.chartCard} aria-labelledby="collections-chart-title">
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.chartTitle} id="collections-chart-title">
                Room collections &amp; snapshot
              </h2>
              <p className={styles.chartSubtitle}>
                {stats.publishedCollections} published of {stats.totalCollections} collections
              </p>
            </div>
            <Link className={styles.chartLink} href="/collections">
              Edit rooms
            </Link>
          </div>

          {analytics.collectionBreakdown.length === 0 ? (
            <p className={styles.chartEmpty}>No collections created yet.</p>
          ) : (
            <div className={styles.collectionList}>
              {analytics.collectionBreakdown.map((col) => {
                const widthPct =
                  col.count > 0 ? Math.max(8, (col.count / maxCollectionCount) * 100) : 0;
                return (
                  <div key={col.id} className={styles.collectionRow}>
                    <div className={styles.collectionTop}>
                      <span className={styles.collectionName}>
                        {col.name}
                        {!col.isPublished ? " (Hidden)" : ""}
                      </span>
                      <span className={styles.collectionCount}>
                        {col.count} {col.count === 1 ? "piece" : "pieces"}
                      </span>
                    </div>
                    <div className={styles.collectionTrack} aria-hidden="true">
                      <div
                        className={styles.collectionFill}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className={styles.quickMetaGrid}>
            <Link href="/subscribers" className={styles.quickMetaTile}>
              <span className={styles.quickMetaLabel}>Subscribers</span>
              <span className={styles.quickMetaValue}>{analytics.subscriberCount}</span>
            </Link>
            <Link href="/team" className={styles.quickMetaTile}>
              <span className={styles.quickMetaLabel}>Admins</span>
              <span className={styles.quickMetaValue}>{analytics.teamCount}</span>
            </Link>
            <Link href="/products" className={styles.quickMetaTile}>
              <span className={styles.quickMetaLabel}>Featured</span>
              <span className={styles.quickMetaValue}>{stats.featuredProducts}</span>
            </Link>
            <Link href="/products" className={styles.quickMetaTile}>
              <span className={styles.quickMetaLabel}>New arrivals</span>
              <span className={styles.quickMetaValue}>{stats.newArrivals}</span>
            </Link>
          </div>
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
