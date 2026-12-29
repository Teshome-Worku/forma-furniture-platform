import styles from "./dashboard.module.css";

export const metadata = { title: "Overview | FORMA Admin" };
export const instant = false;

export default function DashboardPage() {
  return (
    <section aria-labelledby="dashboard-title">
      <p className={styles.eyebrow}>Workspace</p>
      <h1 className={styles.title} id="dashboard-title">Overview</h1>
      <p className={styles.intro}>Your FORMA administration workspace is ready.</p>
      <div className={styles.panel}>
        <p className={styles.panelLabel}>Catalog</p>
        <h2 className={styles.panelTitle}>Management tools are coming next</h2>
        <p className={styles.panelText}>Product and collection administration will appear here in a later milestone.</p>
      </div>
    </section>
  );
}
