import Image from "next/image";
import Link from "next/link";
import { BrandStory } from "@/components/brand-story";
import { FeaturedCollections } from "@/components/featured-collections";
import { FeaturedFurniture } from "@/components/featured-furniture";
import { HomeFinalCta } from "@/components/home-final-cta";
import { MaterialStory } from "@/components/material-story";
import { NewArrivals } from "@/components/new-arrivals";
import { ThreeDExperience } from "@/components/three-d-experience";
import { get3DEnabledProducts, getCollections, getProducts } from "@/data/catalog.server";
import styles from "./home-hero.module.css";

export const instant = false;

export default async function Home() {
  const [collections, products, threeDProducts] = await Promise.all([
    getCollections(),
    getProducts(),
    get3DEnabledProducts(),
  ]);
  const threeDProduct = threeDProducts[0];
  const featuredProducts = products
    .filter((product) => product.featured && product.id !== threeDProduct?.id)
    .sort((a, b) => b.releasedOrder - a.releasedOrder)
    .slice(0, 4);
  const shownProductIds = new Set([
    ...featuredProducts.map((product) => product.id),
    ...(threeDProduct ? [threeDProduct.id] : []),
  ]);
  const newArrivals = products
    .filter((product) => product.newArrival && !shownProductIds.has(product.id))
    .sort((a, b) => b.releasedOrder - a.releasedOrder)
    .slice(0, 4);

  return (
    <main id="main-content" tabIndex={-1}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.imageFrame}>
          <Image
            className={styles.image}
            src="/images/forma-living-room.jpg"
            alt="A sunlit contemporary living room with a linen sofa, natural wood furniture, and tall windows."
            fill
            preload
            sizes="100vw"
          />
        </div>

        <div className={styles.copy}>
          <p className={styles.eyebrow}>Furniture · Form · Living</p>
          <h1 className={styles.title} id="hero-title">
            <span>Furniture for</span>
            <span>considered living.</span>
          </h1>
          <p className={styles.description}>
            Shop thoughtfully selected furniture, explore its materials, and inspect supported pieces in 3D.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} href="/shop">
              Shop the collection
            </Link>
            <Link className={styles.secondaryAction} href="/3d-experience">
              Explore 3D
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3.5 10h12m-5-5 5 5-5 5" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
      <FeaturedCollections collections={collections} />
      <FeaturedFurniture products={featuredProducts} />
      <MaterialStory />
      {threeDProduct ? <ThreeDExperience product={threeDProduct} /> : null}
      <NewArrivals products={newArrivals} />
      <BrandStory />
      <HomeFinalCta />
    </main>
  );
}
