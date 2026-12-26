import Image from "next/image";
import Link from "next/link";
import styles from "./material-story.module.css";

export function MaterialStory() {
  return (
    <section className={styles.section} aria-labelledby="material-story-title">
      <figure className={styles.media}>
        <div className={styles.imageFrame}>
          <Image
            src="/images/story/forma-philosophy.jpg"
            alt="Walnut joinery on a timber workbench beside a hand plane, wood shavings, linen, and a brass marking gauge."
            fill
            sizes="(max-width: 959px) 100vw, 56vw"
            className={styles.image}
          />
        </div>
        <figcaption className={styles.caption}>A study in material and form</figcaption>
      </figure>

      <div className={styles.copy}>
        <p className={styles.eyebrow}>Material, considered</p>
        <h2 className={styles.heading} id="material-story-title">
          Good design begins with what you can feel.
        </h2>
        <p className={styles.description}>
          Grain, texture, proportion, and finish give each piece its character.
          Explore furniture through its materials and details.
        </p>
        <Link className={styles.link} href="/shop">
          Explore materials and finishes
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3.5 10h12m-5-5 5 5-5 5" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
