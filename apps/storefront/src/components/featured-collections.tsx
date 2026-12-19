import Image from "next/image";
import Link from "next/link";
import styles from "./featured-collections.module.css";

type CollectionItem = {
  name: string;
  subtitle: string;
  href: string;
  image: string;
  alt: string;
  sizes: string;
  slot: "item1" | "item2" | "item3" | "item4";
  orientation: "landscape" | "portrait";
};

const collections: CollectionItem[] = [
  {
    name: "Living Room",
    subtitle: "Sofas, tables & calm lounging",
    href: "/#featured-furniture-title",
    image: "/images/collections/living-room.jpg",
    alt: "Sunlit contemporary living room with a low ivory bouclé sofa, solid walnut coffee table, olive lounge chair, and tall black steel-framed windows.",
    sizes: "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 52vw",
    slot: "item1",
    orientation: "landscape",
  },
  {
    name: "Sofas & Seating",
    subtitle: "Sculptural forms in linen & walnut",
    href: "/#featured-furniture-title",
    image: "/images/collections/seating.jpg",
    alt: "Curved ivory modular sofa paired with a walnut-framed lounge chair with muted terracotta cushions and a solid oak side table against a warm plaster wall.",
    sizes: "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 37vw",
    slot: "item2",
    orientation: "portrait",
  },
  {
    name: "Dining",
    subtitle: "Solid timber tables & woven seating",
    href: "/#featured-furniture-title",
    image: "/images/collections/dining.jpg",
    alt: "Minimalist solid walnut dining table surrounded by six sculpted chairs with woven paper-cord seats under a soft linen pendant light.",
    sizes: "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 37vw",
    slot: "item3",
    orientation: "portrait",
  },
  {
    name: "Bedroom",
    subtitle: "Quiet platforms & natural textiles",
    href: "/#featured-furniture-title",
    image: "/images/collections/bedroom.jpg",
    alt: "Serene contemporary bedroom centered on a low solid walnut platform bed with layered sand and ivory linen bedding, olive pillows, and matching timber nightstands.",
    sizes: "(max-width: 640px) 92vw, (max-width: 959px) 46vw, 52vw",
    slot: "item4",
    orientation: "landscape",
  },
];

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.5 14.5 14.5 5.5M7.5 5.5h7v7" />
    </svg>
  );
}

export function FeaturedCollections() {
  return (
    <section className={styles.section} aria-labelledby="collections-title">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <div>
            <p className={styles.eyebrow}>Collections</p>
            <h2 className={styles.heading} id="collections-title">
              Explore by collection
            </h2>
          </div>
          <p className={styles.description}>
            Discover pieces for every corner of your home.
          </p>
        </header>

        <div className={styles.grid}>
          {collections.map((collection) => (
            <article
              className={`${styles.collection} ${styles[collection.slot]}`}
              key={collection.name}
            >
              <Link
                className={styles.cardLink}
                href={collection.href}
                aria-label={`Browse ${collection.name} in selected pieces`}
              >
                <figure className={styles.figure}>
                  <div
                    className={`${styles.imageFrame} ${
                      collection.orientation === "portrait"
                        ? styles.portraitFrame
                        : styles.landscapeFrame
                    }`}
                  >
                    <Image
                      className={styles.image}
                      src={collection.image}
                      alt={collection.alt}
                      fill
                      sizes={collection.sizes}
                    />
                  </div>
                  <figcaption className={styles.caption}>
                    <div className={styles.captionText}>
                      <h3 className={styles.title}>{collection.name}</h3>
                      <p className={styles.subtitle}>{collection.subtitle}</p>
                    </div>
                    <span className={styles.arrow} aria-hidden="true">
                      <ArrowUpRightIcon />
                    </span>
                  </figcaption>
                </figure>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
