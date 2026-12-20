import Link from "next/link";
import styles from "../three-d-showroom.module.css";

export default function ThreeDProductNotFound() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <div className={styles.notFoundBox}>
        <p className={styles.eyebrow}>404 · 3D Showroom</p>
        <h1 className={styles.heading}>3D view unavailable.</h1>
        <p className={styles.notFoundText}>
          The requested piece either does not exist in our catalog or does not
          yet have a registered interactive 3D studio model.
        </p>

        <div className={styles.notFoundActions}>
          <Link className={styles.primaryAction} href="/3d-experience">
            Open 3D showroom
          </Link>
          <Link className={styles.secondaryAction} href="/shop">
            Browse all furniture
          </Link>
        </div>
      </div>
    </main>
  );
}
