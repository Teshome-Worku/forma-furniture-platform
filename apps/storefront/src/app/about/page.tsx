import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./about.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "About | ZED Furniture",
  description:
    "Discover ZED Furniture's design philosophy, natural materials, and approach to thoughtful contemporary furniture.",
};

const PILLARS = [
  {
    number: "01",
    title: "Timeless Form",
    description:
      "Quiet architectural silhouettes and balanced proportions designed to outlast passing seasonal trends.",
  },
  {
    number: "02",
    title: "Natural Materials",
    description:
      "Solid American walnut, natural oak, honed stone, and heavyweight woven textiles that gain character over time.",
  },
  {
    number: "03",
    title: "Made for Living",
    description:
      "Comfort, joinery, and durability considered around how homes genuinely gather, work, and rest.",
  },
] as const;

const MATERIALS = [
  {
    name: "American Walnut",
    detail: "Matte hand-oiled finish with warm, natural grain variation.",
    swatch: "#765B46",
  },
  {
    name: "Warm Ivory Bouclé",
    detail: "Tactile, heavyweight woven upholstery for soft architectural seating.",
    swatch: "#DCD3C5",
  },
  {
    name: "Muted Olive Wool",
    detail: "Earth-toned textured weave selected for calm everyday depth.",
    swatch: "#85866B",
  },
  {
    name: "Terracotta Accents",
    detail: "Warm mineral tones that ground neutral living and dining rooms.",
    swatch: "#B87558",
  },
] as const;

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export default function AboutPage() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>About ZED Furniture</p>
          <h1 className={styles.heading} id="about-title">
            Designed with intention. Made for living.
          </h1>
          <p className={styles.lead}>
            ZED Furniture brings together considered furniture forms, honest natural
            materials, and an interactive digital showroom — helping you choose
            pieces that bring lasting calm and character to your space.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryButton} href="/shop">
              <span>Shop furniture</span>
              <ArrowRightIcon />
            </Link>
            <Link className={styles.secondaryButton} href="/3d-experience">
              Explore 3D showroom
            </Link>
          </div>
        </div>

        <div className={styles.heroMedia}>
          <div className={styles.heroImageFrame}>
            <Image
              src="/images/experience/beyond-the-image.jpg"
              alt="A walnut lounge chair and tactile wood, linen, wool, and stone samples arranged in a quiet studio."
              fill
              priority
              sizes="(max-width: 959px) 92vw, 48vw"
              className={styles.image}
            />
          </div>
        </div>
      </section>

      <section
        className={styles.philosophy}
        id="philosophy"
        aria-labelledby="philosophy-title"
      >
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Our philosophy</p>
          <h2 className={styles.sectionHeading} id="philosophy-title">
            Three principles behind every piece.
          </h2>
        </div>

        <div className={styles.pillarGrid}>
          {PILLARS.map((pillar) => (
            <article className={styles.pillarCard} key={pillar.number}>
              <span className={styles.pillarNumber}>{pillar.number}</span>
              <h3 className={styles.pillarTitle}>{pillar.title}</h3>
              <p className={styles.pillarText}>{pillar.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.craftBand} aria-labelledby="craft-title">
        <div className={styles.craftMedia}>
          <Image
            src="/images/story/forma-philosophy.jpg"
            alt="Walnut joinery on a timber workbench beside a hand plane, wood shavings, linen, and a brass marking gauge."
            fill
            sizes="(max-width: 959px) 100vw, 50vw"
            className={styles.image}
          />
        </div>

        <div className={styles.craftPanel}>
          <div className={styles.craftCopy}>
            <p className={styles.craftEyebrow}>Material &amp; craft</p>
            <h2 className={styles.craftHeading} id="craft-title">
              Good design begins with what you can feel.
            </h2>
            <p className={styles.craftText}>
              Grain, texture, proportion, and finish define how furniture lives
              inside a room. We curate an earth-and-material palette meant to
              pair effortlessly across living, dining, and bedroom spaces.
            </p>

            <ul className={styles.materialList} aria-label="Material palette">
              {MATERIALS.map((material) => (
                <li className={styles.materialItem} key={material.name}>
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: material.swatch }}
                    aria-hidden="true"
                  />
                  <div>
                    <p className={styles.materialName}>{material.name}</p>
                    <p className={styles.materialDetail}>{material.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className={styles.ctaSection} aria-labelledby="about-cta-title">
        <div className={styles.ctaBanner}>
          <p className={styles.ctaEyebrow}>Experience ZED Furniture</p>
          <h2 className={styles.ctaHeading} id="about-cta-title">
            Make room for what feels like you.
          </h2>
          <p className={styles.ctaText}>
            Browse room-by-room collections or inspect supported pieces up close
            in interactive 3D.
          </p>
          <div className={styles.ctaActions}>
            <Link className={styles.ctaPrimary} href="/collections">
              Browse collections
            </Link>
            <Link className={styles.ctaSecondary} href="/shop">
              View all furniture
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
