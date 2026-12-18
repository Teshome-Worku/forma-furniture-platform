import Image from "next/image";
import styles from "./featured-collections.module.css";

const collections = [
  {
    name: "Living Room",
    image: "/images/collections/living-room.jpg",
    alt: "Warm contemporary living room with a sculptural fireplace, natural wood tables, and layered seating.",
  },
  {
    name: "Sofas & Seating",
    image: "/images/collections/seating.jpg",
    alt: "Close editorial view of a softly textured ivory upholstered chair.",
  },
  {
    name: "Dining",
    image: "/images/collections/dining.jpg",
    alt: "Natural wood dining table and chairs in a softly sunlit room.",
  },
  {
    name: "Bedroom",
    image: "/images/collections/bedroom.jpg",
    alt: "Quiet contemporary bedroom with a linen bed and richly grained wood walls.",
  },
];

export function FeaturedCollections() {
  return (
    <section className={styles.section} aria-labelledby="collections-title">
      <header className={styles.intro}>
        <h2 className={styles.heading} id="collections-title">
          Explore by collection
        </h2>
        <p className={styles.description}>
          Discover pieces for every corner of your home.
        </p>
      </header>

      <div className={styles.grid}>
        {collections.map((collection, index) => (
          <article className={`${styles.collection} ${styles[`collection${index + 1}`]}`} key={collection.name}>
            <figure className={styles.figure}>
              <div className={styles.imageFrame}>
                <Image
                  className={styles.image}
                  src={collection.image}
                  alt={collection.alt}
                  fill
                  sizes="(max-width: 700px) 92vw, (max-width: 1000px) 46vw, 54vw"
                />
              </div>
              <figcaption className={styles.caption}>
                <h3>{collection.name}</h3>
                <span aria-hidden="true">↗</span>
              </figcaption>
            </figure>
          </article>
        ))}
      </div>
    </section>
  );
}
