import { BrandStory } from "@/components/brand-story";
import { FeaturedCollections } from "@/components/featured-collections";
import { FeaturedFurniture } from "@/components/featured-furniture";
import { HomeHeroCarousel } from "@/components/home-hero-carousel";
import { HomeFinalCta } from "@/components/home-final-cta";
import { MaterialStory } from "@/components/material-story";
import { NewArrivals } from "@/components/new-arrivals";
import { ThreeDExperience } from "@/components/three-d-experience";
import { get3DEnabledProducts, getCollections, getProducts } from "@/data/catalog.server";

export const instant = false;

const HERO_IMAGE = "/images/hero/Isolated Walnut Frame Lounge Chair.png";

export default async function Home() {
  const [collections, products, threeDProducts] = await Promise.all([
    getCollections(),
    getProducts(),
    get3DEnabledProducts(),
  ]);
  const threeDProduct = threeDProducts[0];
  const heroProducts = products
    .filter((product) => product.slug === "sculpted-lounge-chair")
    .map((product) => ({ ...product, heroImage: HERO_IMAGE }));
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
      <HomeHeroCarousel products={heroProducts} />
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
