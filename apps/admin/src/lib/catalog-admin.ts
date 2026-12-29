import "server-only";

import { requireAdmin } from "@/lib/admin-auth";
import type {
  AdminCategory,
  AdminCollection,
  AdminOverviewStats,
  AdminProductDetail,
  AdminProductSummary,
  AvailabilityStatus,
} from "@/lib/catalog-types";
import { createAdminServiceClient } from "@/lib/supabase/admin";

type Row = Record<string, unknown>;

export type CatalogLoadResult<T> = {
  data: T;
  permissionError: string | null;
};

function formatDbError(error: { code?: string; message?: string } | null): string {
  if (!error) return "Unknown database error.";
  if (error.code === "42501") {
    return "Database write/read access for service_role has not been granted yet. Run the SQL migration `supabase/migrations/20261229224500_grant_service_role_catalog_admin.sql` in your Supabase SQL Editor and refresh.";
  }
  return error.message || "Unable to load catalog records from Supabase.";
}

function mapProductSummary(row: Row): AdminProductSummary {
  const category = row.categories as Row | null;
  const images = ((row.product_images as Row[] | null) ?? []).sort(
    (a, b) => Number(a.sort_order) - Number(b.sort_order),
  );
  const primaryImage = images.find((img) => Boolean(img.is_primary)) ?? images[0];
  const productCollections = (row.product_collections as Row[] | null) ?? [];

  return {
    id: String(row.id),
    slug: String(row.slug),
    sku: String(row.sku),
    name: String(row.name),
    categoryId: String(row.category_id),
    categoryName: category ? String(category.name) : "Uncategorized",
    priceEtb: Number(row.price_etb),
    originalPriceEtb:
      row.original_price_etb == null ? null : Number(row.original_price_etb),
    availability: String(row.availability) as AvailabilityStatus,
    material: String(row.material),
    featured: Boolean(row.featured),
    newArrival: Boolean(row.new_arrival),
    isPublished: Boolean(row.is_published),
    releasedOrder: Number(row.released_order),
    primaryImageUrl: primaryImage ? String(primaryImage.url) : null,
    primaryImageAlt: primaryImage ? String(primaryImage.alt) : String(row.name),
    collectionIds: productCollections.map((item) => String(item.collection_id)),
    updatedAt: String(row.updated_at),
  };
}

export async function getAdminCategories(): Promise<CatalogLoadResult<AdminCategory[]>> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const [catRes, prodRes] = await Promise.all([
    sb.from("categories").select("id, slug, name, sort_order").order("sort_order", { ascending: true }),
    sb.from("products").select("category_id"),
  ]);

  if (catRes.error) {
    return { data: [], permissionError: formatDbError(catRes.error) };
  }

  const counts = new Map<string, number>();
  for (const row of prodRes.data ?? []) {
    const id = String(row.category_id);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return {
    data: (catRes.data ?? []).map((row) => ({
      id: String(row.id),
      slug: String(row.slug),
      name: String(row.name),
      sortOrder: Number(row.sort_order),
      productCount: counts.get(String(row.id)) ?? 0,
    })),
    permissionError: null,
  };
}

export async function getAdminCollections(): Promise<CatalogLoadResult<AdminCollection[]>> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const [colRes, linkRes] = await Promise.all([
    sb
      .from("collections")
      .select(
        "id, slug, name, subtitle, description, editorial_intro, image_url, image_alt, orientation, sort_order, is_published",
      )
      .order("sort_order", { ascending: true }),
    sb.from("product_collections").select("collection_id"),
  ]);

  if (colRes.error) {
    return { data: [], permissionError: formatDbError(colRes.error) };
  }

  const counts = new Map<string, number>();
  for (const row of linkRes.data ?? []) {
    const id = String(row.collection_id);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return {
    data: (colRes.data ?? []).map((row) => ({
      id: String(row.id),
      slug: String(row.slug),
      name: String(row.name),
      subtitle: String(row.subtitle),
      description: String(row.description),
      editorialIntro: String(row.editorial_intro),
      imageUrl: String(row.image_url),
      imageAlt: String(row.image_alt),
      orientation: (row.orientation === "portrait" ? "portrait" : "landscape"),
      sortOrder: Number(row.sort_order),
      isPublished: Boolean(row.is_published),
      productCount: counts.get(String(row.id)) ?? 0,
    })),
    permissionError: null,
  };
}

export async function getAdminProducts(): Promise<CatalogLoadResult<AdminProductSummary[]>> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const { data, error } = await sb
    .from("products")
    .select(
      "id, slug, sku, name, category_id, price_etb, original_price_etb, availability, material, featured, new_arrival, is_published, released_order, updated_at, categories(name), product_images(url, alt, sort_order, is_primary), product_collections(collection_id)",
    )
    .order("released_order", { ascending: true });

  if (error) {
    return { data: [], permissionError: formatDbError(error) };
  }

  return {
    data: (data as unknown as Row[]).map(mapProductSummary),
    permissionError: null,
  };
}

export async function getAdminProductById(
  id: string,
): Promise<CatalogLoadResult<AdminProductDetail | null>> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const { data, error } = await sb
    .from("products")
    .select(
      "id, slug, sku, name, short_description, full_description, category_id, price_etb, original_price_etb, availability, material, finish_summary, dimensions, featured, new_arrival, is_published, released_order, updated_at, categories(name), product_images(id, url, alt, sort_order, is_primary), product_finishes(id, name, swatch_hex, is_default, sort_order), product_collections(collection_id)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { data: null, permissionError: formatDbError(error) };
  }
  if (!data) {
    return { data: null, permissionError: null };
  }

  const row = data as unknown as Row;
  const summary = mapProductSummary(row);
  const images = ((row.product_images as Row[] | null) ?? [])
    .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
    .map((img) => ({
      id: String(img.id),
      url: String(img.url),
      alt: String(img.alt),
      sortOrder: Number(img.sort_order),
      isPrimary: Boolean(img.is_primary),
    }));

  const finishes = ((row.product_finishes as Row[] | null) ?? [])
    .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
    .map((finish) => ({
      id: String(finish.id),
      name: String(finish.name),
      swatchHex: String(finish.swatch_hex),
      isDefault: Boolean(finish.is_default),
      sortOrder: Number(finish.sort_order),
    }));

  return {
    data: {
      ...summary,
      shortDescription: String(row.short_description),
      fullDescription: String(row.full_description),
      finishSummary: String(row.finish_summary),
      dimensions: String(row.dimensions),
      images,
      finishes,
    },
    permissionError: null,
  };
}

export async function getAdminOverviewData(): Promise<{
  stats: AdminOverviewStats;
  recentProducts: AdminProductSummary[];
  permissionError: string | null;
}> {
  const [productsRes, categoriesRes, collectionsRes] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
    getAdminCollections(),
  ]);

  const permissionError =
    productsRes.permissionError ||
    categoriesRes.permissionError ||
    collectionsRes.permissionError;

  const products = productsRes.data;
  const collections = collectionsRes.data;

  const stats: AdminOverviewStats = {
    totalProducts: products.length,
    publishedProducts: products.filter((p) => p.isPublished).length,
    hiddenProducts: products.filter((p) => !p.isPublished).length,
    inStockProducts: products.filter((p) => p.availability === "In Stock").length,
    onRequestProducts: products.filter((p) => p.availability === "On Request").length,
    soldOutProducts: products.filter((p) => p.availability === "Sold Out").length,
    featuredProducts: products.filter((p) => p.featured).length,
    newArrivals: products.filter((p) => p.newArrival).length,
    totalCategories: categoriesRes.data.length,
    totalCollections: collections.length,
    publishedCollections: collections.filter((c) => c.isPublished).length,
  };

  const recentProducts = [...products]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  return { stats, recentProducts, permissionError };
}
