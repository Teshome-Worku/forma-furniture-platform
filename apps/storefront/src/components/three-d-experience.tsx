import Image from "next/image";
import Link from "next/link";
import styles from "./three-d-experience.module.css";

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export function ThreeDExperience() {
  return (
    <section
      className={styles.section}
      aria-labelledby="three-d-experience-title"
    >
      <div className={styles.inner}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>Beyond the image</p>
            <h2 className={styles.heading} id="three-d-experience-title">
              See furniture from a different perspective.
            </h2>
            <p className={styles.description}>
              Explore the details, materials, and forms of thoughtfully designed
              furniture through an immersive digital experience.
            </p>
            <div className={styles.actions}>
              <Link className={styles.cta} href="/#three-d-experience-title">
                Explore the 3D experience
                <ArrowRightIcon />
              </Link>
            </div>
          </div>

          <figure className={styles.media}>
            <div className={styles.imageFrame}>
              <Image
                className={styles.image}
                src="/images/experience/beyond-the-image.jpg"
                alt="Three-quarter architectural studio view of a solid walnut and ivory bouclé lounge chair alongside a travertine plinth holding walnut, linen, olive wool, and stone material samples."
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 959px) 90vw, 52vw"
              />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
