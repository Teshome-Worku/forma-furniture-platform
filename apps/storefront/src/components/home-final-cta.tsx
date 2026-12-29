import Link from "next/link";
import styles from "./home-final-cta.module.css";

export function HomeFinalCta() {
  return (
    <section className={styles.section} aria-labelledby="home-final-title">
      <div className={styles.banner}>
        <p className={styles.eyebrow}>Find your starting point</p>
        <h2 className={styles.heading} id="home-final-title">
          Make room for what feels like you.
        </h2>
        <p className={styles.description}>
          Explore curated collections or inspect supported pieces up close in
          our interactive 3D showroom.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/shop">
            Shop furniture
          </Link>
          <Link className={styles.secondary} href="/collections">
            Browse collections
          </Link>
        </div>
      </div>
    </section>
  );
}
