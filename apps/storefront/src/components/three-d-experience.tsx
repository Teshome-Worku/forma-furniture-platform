import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/catalog";
import styles from "./three-d-experience.module.css";

type ThreeDExperienceProps = {
  product: Product & { model3D: NonNullable<Product["model3D"]> };
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export function ThreeDExperience({ product }: ThreeDExperienceProps) {
  return (
    <section
      className={styles.section}
      aria-labelledby="three-d-experience-title"
    >
      <div className={styles.inner}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>A closer look · Selected in 3D</p>
            <h2 className={styles.heading} id="three-d-experience-title">
              {product.name}, from every angle.
            </h2>
            <p className={styles.description}>
              Rotate and inspect this supported furniture model to explore its
              form and proportions in an interactive view.
            </p>
            <div className={styles.actions}>
              <Link className={styles.cta} href={`/3d-experience/${product.slug}`}>
                Inspect this piece in 3D
                <ArrowRightIcon />
              </Link>
            </div>
          </div>

          <Link
            className={styles.media}
            href={`/3d-experience/${product.slug}`}
            aria-label={`Open ${product.name} interactive 3D view`}
          >
            <div className={styles.imageFrame}>
              <Image
                className={styles.image}
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 959px) 90vw, 52vw"
              />
              <span className={styles.mediaLabel}>Interactive 3D available</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
