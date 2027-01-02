import Link from "next/link";
import styles from "./not-found.module.css";

export default function StorefrontNotFound() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <p className={styles.eyebrow}>404 · Not found</p>
      <h1 className={styles.heading}>This piece or space could not be found.</h1>
      <p className={styles.description}>
        The page you requested may have moved or is not part of the current
        ZED Furniture catalog.
      </p>
      <div className={styles.actions}>
        <Link className={styles.primaryAction} href="/shop">
          Explore the shop
        </Link>
        <Link className={styles.secondaryAction} href="/">
          Return home
        </Link>
      </div>
    </main>
  );
}
