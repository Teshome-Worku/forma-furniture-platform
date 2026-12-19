import Image from "next/image";
import Link from "next/link";
import styles from "./brand-story.module.css";

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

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
              <Link className={styles.cta} href="/#brand-story-title">
                Discover our philosophy
                <ArrowRightIcon />
              </Link>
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
