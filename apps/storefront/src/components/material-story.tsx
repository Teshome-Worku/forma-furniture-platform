import Image from "next/image";
import Link from "next/link";
import styles from "./material-story.module.css";

const MATERIALS = [
  { name: "American Walnut", finish: "Hand-oiled", swatch: "#765B46" },
  { name: "Natural Linen", finish: "Woven bouclé", swatch: "#DCD3C5" },
  { name: "Muted Olive", finish: "Textured wool", swatch: "#85866B" },
] as const;

export function MaterialStory() {
  return (
    <section
      className={styles.section}
      id="philosophy"
      aria-labelledby="material-story-title"
    >
      <div className={styles.media}>
        <Image
          src="/images/story/forma-philosophy.jpg"
          alt="Walnut joinery on a timber workbench beside a hand plane, wood shavings, linen, and a brass marking gauge."
          fill
          sizes="(max-width: 959px) 100vw, 52vw"
          className={styles.image}
        />
      </div>

      <div className={styles.panel}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Material, considered</p>
          <h2 className={styles.heading} id="material-story-title">
            Good design begins with what you can feel.
          </h2>
          <p className={styles.description}>
            Grain, texture, proportion, and finish give each piece its quiet
            character. Every detail is chosen to age gracefully in everyday life.
          </p>

          <ul className={styles.swatches} aria-label="Signature materials">
            {MATERIALS.map((material) => (
              <li className={styles.swatchItem} key={material.name}>
                <span
                  className={styles.swatchDot}
                  style={{ backgroundColor: material.swatch }}
                  aria-hidden="true"
                />
                <span className={styles.swatchText}>
                  <span className={styles.swatchName}>{material.name}</span>
                  <span className={styles.swatchFinish}>{material.finish}</span>
                </span>
              </li>
            ))}
          </ul>

          <Link className={styles.link} href="/shop">
            Explore materials and finishes
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3.5 10h12m-5-5 5 5-5 5" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
