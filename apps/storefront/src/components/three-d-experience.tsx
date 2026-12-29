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

function CubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </svg>
  );
}

function RotateIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12a9 9 0 0 1 15.3-6.4L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15.3 6.4L3 16" />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5M11 8v6M8 11h6" />
    </svg>
  );
}

export function ThreeDExperience({ product }: ThreeDExperienceProps) {
  return (
    <section
      className={styles.section}
      id="three-d-experience"
      aria-labelledby="three-d-experience-title"
    >
      <div className={styles.card}>
        <div className={styles.copy}>
          <p className={styles.badge}>
            <CubeIcon />
            <span>Interactive 3D Showroom</span>
          </p>

          <h2 className={styles.heading} id="three-d-experience-title">
            {product.name}, from every angle.
          </h2>

          <p className={styles.description}>
            Inspect the silhouette, cushions, and walnut finish up close in our
            interactive 3D viewer before choosing a place in your space.
          </p>

          <ul className={styles.features} aria-label="3D viewer capabilities">
            <li className={styles.featureItem}>
              <RotateIcon />
              <span>360° orbit</span>
            </li>
            <li className={styles.featureItem}>
              <ZoomIcon />
              <span>Zoom to detail</span>
            </li>
            <li className={styles.featureItem}>
              <CubeIcon />
              <span>True proportion</span>
            </li>
          </ul>

          <div className={styles.actions}>
            <Link className={styles.cta} href={`/3d-experience/${product.slug}`}>
              Inspect in 3D
              <ArrowRightIcon />
            </Link>
            <Link className={styles.secondaryLink} href={`/shop/${product.slug}`}>
              View details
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
              sizes="(max-width: 640px) 92vw, (max-width: 959px) 90vw, 48vw"
            />
            <span className={styles.mediaPill}>
              <CubeIcon />
              <span>Open 3D view</span>
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
