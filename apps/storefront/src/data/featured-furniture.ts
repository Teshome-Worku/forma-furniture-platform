import { formatCatalogPrice } from "@/data/products";
import { getProducts } from "@/data/catalog.server";
import type { ProductAvailability } from "@/types/catalog";

export type FeaturedFurnitureItem = {
  id: string;
  slug: string;
  name: string;
  category: string;
  materialNote: string;
  href: string;
  image: string;
  alt: string;
  formattedPrice: string;
  availability: ProductAvailability;
};

const homepageSlugs = [
  "contemporary-sofa",
  "sculpted-lounge-chair",
  "walnut-coffee-table",
  "minimal-dining-chair",
] as const;

export async function getFeaturedFurnitureItems(): Promise<FeaturedFurnitureItem[]> {
  const products = await getProducts();
  return homepageSlugs
  .map((slug) => products.find((product) => product.slug === slug))
  .filter((product): product is NonNullable<typeof product> => Boolean(product))
  .map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    materialNote: product.material,
    href: `/shop/${product.slug}`,
    image: product.image,
    alt: product.imageAlt,
    formattedPrice: formatCatalogPrice(product.price),
    availability: product.availability,
  }));
}
