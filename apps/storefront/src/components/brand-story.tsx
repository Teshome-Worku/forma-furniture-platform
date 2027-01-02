import Image from "next/image";
import Link from "next/link";
import styles from "./brand-story.module.css";

const PILLARS = [
  {
    title: "Timeless Form",
    text: "Quiet proportions designed to outlast passing trends.",
  },
  {
    title: "Natural Materials",
    text: "Solid timber, woven bouclé, and honest tactile finishes.",
  },
  {
    title: "Made for Living",
    text: "Comfort and durability shaped around everyday routines.",
  },
] as const;

export function BrandStory() {
  return (
    <section
      className={styles.section}
      id="about"
      aria-labelledby="brand-story-title"
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>The ZED Furniture point of view</p>
          <h2 className={styles.heading} id="brand-story-title">
            Pieces for the ways we live.
          </h2>
          <p className={styles.description}>
            We believe a meaningful space begins with thoughtful choices. Explore
            furniture through its shape, material, and quiet presence in a room.
          </p>

          <ul className={styles.pillars}>
            {PILLARS.map((pillar) => (
              <li className={styles.pillar} key={pillar.title}>
                <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                <p className={styles.pillarText}>{pillar.text}</p>
              </li>
            ))}
          </ul>

          <Link className={styles.cta} href="/collections">
            Explore our collections
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3.5 10h12m-5-5 5 5-5 5" />
            </svg>
          </Link>
        </div>

        <figure className={styles.media}>
          <div className={styles.imageFrame}>
            <Image
              className={styles.image}
              src="/images/experience/beyond-the-image.jpg"
              alt="A walnut lounge chair and tactile wood, linen, wool, and stone samples arranged in a quiet studio."
              fill
              sizes="(max-width: 959px) 92vw, 44vw"
            />
          </div>
        </figure>
      </div>
    </section>
  );
}
