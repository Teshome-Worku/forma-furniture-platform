import "server-only";

import { cache } from "react";
import { getProduct3DConfig } from "@/data/product-3d-models";
import type { Collection, CollectionSlug, Product, ProductAvailability } from "@/types/catalog";
import { createClient } from "@/lib/supabase/server";

type Row = Record<string, unknown>;

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string") throw new Error(`Catalog record missing ${field}.`);
  return value;
}

function mapCollection(row: Row): Collection {
  return {
    slug: requiredString(row.slug, "collection.slug") as CollectionSlug,
    name: requiredString(row.name, "collection.name"),
    subtitle: requiredString(row.subtitle, "collection.subtitle"),
    description: requiredString(row.description, "collection.description"),
    editorialIntro: requiredString(row.editorial_intro, "collection.editorial_intro"),
    image: requiredString(row.image_url, "collection.image_url"),
    imageAlt: requiredString(row.image_alt, "collection.image_alt"),
    orientation: requiredString(row.orientation, "collection.orientation") as Collection["orientation"],
  };
}

function mapProduct(row: Row): Product {
  const category = row.categories as Row | null;
  const images = (row.product_images as Row[] | null) ?? [];
  const finishes = (row.product_finishes as Row[] | null) ?? [];
  const productCollections = (row.product_collections as Row[] | null) ?? [];
  const colorOptions = finishes
    .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
    .map((finish) => ({
      name: requiredString(finish.name, "finish.name"),
      swatchHex: requiredString(finish.swatch_hex, "finish.swatch_hex"),
    }));
  const defaultFinish = finishes.find((finish) => finish.is_default) ?? finishes[0];
  const orderedImages = images.sort((a, b) => Number(a.sort_order) - Number(b.sort_order));
  const primaryImage = orderedImages.find((image) => image.is_primary) ?? orderedImages[0];
  if (!category || !primaryImage) throw new Error(`Catalog product ${String(row.slug)} has no category or primary image.`);

  const slug = requiredString(row.slug, "product.slug");
  const model3D = getProduct3DConfig(slug);
  return {
    id: requiredString(row.id, "product.id"),
    slug,
    sku: requiredString(row.sku, "product.sku"),
    name: requiredString(row.name, "product.name"),
    shortDescription: requiredString(row.short_description, "product.short_description"),
    fullDescription: requiredString(row.full_description, "product.full_description"),
    category: requiredString(category.name, "product.category") as Product["category"],
    collectionSlugs: productCollections
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item) => item.collections as Row | null)
      .filter((collection): collection is Row => Boolean(collection))
      .map((collection) => requiredString(collection.slug, "product.collection.slug") as CollectionSlug),
    price: Number(row.price_etb),
    ...(row.original_price_etb == null ? {} : { originalPrice: Number(row.original_price_etb) }),
    availability: requiredString(row.availability, "product.availability") as ProductAvailability,
    image: requiredString(primaryImage.url, "product.primary_image.url"),
    imageAlt: requiredString(primaryImage.alt, "product.primary_image.alt"),
    images: orderedImages.map((image) => ({
      src: requiredString(image.url, "product_image.url"),
      alt: requiredString(image.alt, "product_image.alt"),
    })),
    material: requiredString(row.material, "product.material"),
    finish: requiredString(row.finish_summary, "product.finish_summary"),
    color: defaultFinish ? requiredString(defaultFinish.name, "default_finish.name") : "",
    colorOptions,
    dimensions: requiredString(row.dimensions, "product.dimensions"),
    featured: Boolean(row.featured),
    newArrival: Boolean(row.new_arrival),
    releasedOrder: Number(row.released_order),
    model3D,
    has3DModel: Boolean(model3D),
  };
}

const productSelect = "id, slug, sku, name, short_description, full_description, price_etb, original_price_etb, availability, material, finish_summary, dimensions, featured, new_arrival, released_order, categories(name), product_images(id, url, alt, sort_order, is_primary), product_finishes(id, name, swatch_hex, is_default, sort_order), product_collections(sort_order, collections!inner(slug))";

export const getProducts = cache(async (): Promise<Product[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select(productSelect).eq("is_published", true).order("released_order", { ascending: true });
  if (error) throw new Error(`Unable to load published products: ${error.message}`);
  return (data as unknown as Row[]).map(mapProduct);
});

export const getProductBySlug = cache(async (slug: string): Promise<Product | undefined> =>
  (await getProducts()).find((product) => product.slug === slug));

export const getCategories = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("id, slug, name, sort_order").order("sort_order");
  if (error) throw new Error(`Unable to load categories: ${error.message}`);
  return (data ?? []).map((row) => ({ id: row.id, slug: row.slug, name: row.name, sortOrder: row.sort_order }));
});

export const getCollections = cache(async (): Promise<Collection[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("collections").select("slug, name, subtitle, description, editorial_intro, image_url, image_alt, orientation, sort_order").eq("is_published", true).order("sort_order");
  if (error) throw new Error(`Unable to load collections: ${error.message}`);
  return (data as unknown as Row[]).map(mapCollection);
});

export const getCollectionBySlug = cache(async (slug: string): Promise<Collection | undefined> =>
  (await getCollections()).find((collection) => collection.slug === slug));

export const getFeaturedProducts = cache(async () => (await getProducts()).filter((product) => product.featured));
export const getNewArrivals = cache(async () => (await getProducts()).filter((product) => product.newArrival));
export const get3DEnabledProducts = cache(async () => (await getProducts()).filter((product) => product.has3DModel) as (Product & { model3D: NonNullable<Product["model3D"]>; has3DModel: true })[]);
export const getProductsByCollection = cache(async (slug: CollectionSlug) => (await getProducts()).filter((product) => product.collectionSlugs.includes(slug)));
export const getRelatedProducts = cache(async (product: Product, limit = 4) => {
  const products = await getProducts();
  const sameCategory = products.filter((candidate) => candidate.id !== product.id && candidate.category === product.category);
  const sameCollection = products.filter((candidate) => candidate.id !== product.id && candidate.category !== product.category && candidate.collectionSlugs.some((slug) => product.collectionSlugs.includes(slug)));
  const rest = products.filter((candidate) => candidate.id !== product.id && !sameCategory.includes(candidate) && !sameCollection.includes(candidate));
  return [...sameCategory, ...sameCollection, ...rest].slice(0, limit);
});
export const getProductsByCategory = cache(async (categorySlug: string) => {
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === categorySlug);
  return category ? (await getProducts()).filter((product) => product.category === category.name) : [];
});
