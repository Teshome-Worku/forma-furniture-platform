import Image from "next/image";
import Link from "next/link";
import {
  featuredFurnitureItems,
  type FeaturedFurnitureItem,
} from "@/data/featured-furniture";
import styles from "./featured-furniture.module.css";

type FeaturedFurnitureProps = {
  items?: FeaturedFurnitureItem[];
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export function FeaturedFurniture({
  items = featuredFurnitureItems,
}: FeaturedFurnitureProps) {
  return (
    <section className={styles.section} aria-labelledby="featured-furniture-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <div className={styles.introCopy}>
            <p className={styles.eyebrow}>Featured Furniture</p>
            <h2 className={styles.heading} id="featured-furniture-title">
              Selected pieces
            </h2>
            <p className={styles.description}>
              A considered selection of furniture for everyday living.
            </p>
          </div>

          <Link className={styles.viewAll} href="/#collections-title">
            View all furniture
            <ArrowRightIcon />
          </Link>
        </header>

        <div className={styles.grid}>
          {items.map((item) => {
            const cardContent = (
              <figure className={styles.figure}>
                <div className={styles.imageFrame}>
                  <Image
                    className={styles.image}
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1023px) 46vw, 22vw"
                  />
                </div>
                <figcaption className={styles.caption}>
                  <p className={styles.category}>{item.category}</p>
                  <h3 className={styles.name}>{item.name}</h3>
                  <p className={styles.material}>{item.materialNote}</p>
                  {item.demoPrice ? (
                    <p className={styles.price}>{item.demoPrice}</p>
                  ) : null}
                </figcaption>
              </figure>
            );

            return (
              <article className={styles.item} key={item.id}>
                {item.href ? (
                  <Link className={styles.cardLink} href={item.href}>
                    {cardContent}
                  </Link>
                ) : (
                  cardContent
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
