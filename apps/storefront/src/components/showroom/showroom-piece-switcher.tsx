import Image from "next/image";
import Link from "next/link";
import type { ProductWith3D } from "@/data/products";
import styles from "./showroom-piece-switcher.module.css";

type ShowroomPieceSwitcherProps = {
  products: ProductWith3D[];
  activeSlug: string;
};

export function ShowroomPieceSwitcher({
  products,
  activeSlug,
}: ShowroomPieceSwitcherProps) {
  if (products.length === 0) {
    return null;
  }

  if (products.length === 1) {
    return (
      <section
        className={styles.singleNoteSection}
        aria-label="3D showroom availability"
      >
        <div className={styles.singleNoteHeader}>
          <div>
            <p className={styles.eyebrow}>Showroom Collection</p>
            <p className={styles.singleNoteText}>
              More pieces are coming to the showroom as additional 3D studio
              models are prepared.
            </p>
          </div>

          <div className={styles.singleNoteLinks}>
            <Link className={styles.textLink} href="/3d-experience">
              Showroom overview
            </Link>
            <Link className={styles.textLink} href="/shop">
              Browse full catalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <nav className={styles.switcher} aria-label="Switch 3D showroom piece">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Showroom Pieces ({products.length})</p>
          <h2 className={styles.heading}>Inspect another piece in 3D</h2>
        </div>

        <Link className={styles.textLink} href="/3d-experience">
          All 3D pieces
        </Link>
      </div>

      <ul className={styles.list}>
        {products.map((item) => {
          const isActive = item.slug === activeSlug;
          return (
            <li key={item.id} className={styles.listItem}>
              <Link
                href={`/3d-experience/${item.slug}`}
                className={`${styles.itemLink} ${
                  isActive ? styles.itemLinkActive : ""
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <div className={styles.thumbFrame}>
                  <Image
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="80px"
                    className={styles.thumbImage}
                  />
                </div>

                <div className={styles.itemMeta}>
                  <p className={styles.itemCategory}>
                    {isActive ? "Currently viewing" : item.category}
                  </p>
                  <p className={styles.itemName}>{item.name}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
