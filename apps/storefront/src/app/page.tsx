import Image from "next/image";
import Link from "next/link";
import { BrandStory } from "@/components/brand-story";
import { FeaturedCollections } from "@/components/featured-collections";
import { FeaturedFurniture } from "@/components/featured-furniture";
import { ThreeDExperience } from "@/components/three-d-experience";
import styles from "./home-hero.module.css";

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.imageFrame}>
          <Image
            className={styles.image}
            src="/images/forma-living-room.jpg"
            alt="A sunlit contemporary living room with a linen sofa, natural wood furniture, and tall windows."
            fill
            priority
            sizes="(max-width: 959px) 100vw, 76vw"
          />
        </div>

        <div className={styles.copy}>
          <p className={styles.eyebrow}>Furniture · Form · Living</p>
          <h1 className={styles.title} id="hero-title">
            <span>A considered</span>
            <span> approach to living.</span>
          </h1>
          <p className={styles.description}>
            Furniture and objects thoughtfully selected to make every space feel more like your own.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} href="/#featured-furniture-title">
              Explore furniture
            </Link>
            <Link className={styles.secondaryAction} href="/#three-d-experience-title">
              Experience 3D
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3.5 10h12m-5-5 5 5-5 5" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
      <FeaturedCollections />
      <FeaturedFurniture />
      <ThreeDExperience />
      <BrandStory />
    </main>
  );
}
