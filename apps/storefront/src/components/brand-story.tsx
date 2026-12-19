import Image from "next/image";
import styles from "./brand-story.module.css";

export function BrandStory() {
  return (
    <section className={styles.section} aria-labelledby="brand-story-title">
      <div className={styles.inner}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>The FORMA Philosophy</p>
            <h2 className={styles.heading} id="brand-story-title">
              <span className={styles.headingLine}>Designed with intention.</span>
              <span className={styles.headingLine}>Made for living.</span>
            </h2>
            <p className={styles.description}>
              We believe a meaningful space begins with thoughtful choices. From
              natural materials to considered forms, every piece should bring
              lasting character, comfort, and purpose to the way we live.
            </p>
            <div className={styles.actions}>
              <button
                className={styles.ctaPlaceholder}
                type="button"
                disabled
                aria-describedby="brand-story-status"
              >
                Discover our philosophy
              </button>
              <p className={styles.statusNote} id="brand-story-status">
                Full philosophy story coming soon.
              </p>
            </div>
          </div>

          <figure className={styles.media}>
            <div className={styles.imageFrame}>
              <Image
                className={styles.image}
                src="/images/story/forma-philosophy.jpg"
                alt="Hand-shaped solid walnut furniture joinery resting on a wooden workbench beside a hand plane, wood shavings, folded oatmeal linen, and a brass marking gauge in soft daylight."
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 959px) 90vw, 40vw"
              />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
