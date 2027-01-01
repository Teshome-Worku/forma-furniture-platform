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

export type CategoryBreakdownItem = {
  id: string;
  name: string;
  count: number;
  totalValueEtb: number;
};

export type AvailabilitySegment = {
  label: AvailabilityStatus;
  count: number;
  color: string;
};

export type PriceBucket = {
  label: string;
  count: number;
};

export type CollectionBreakdownItem = {
  id: string;
  name: string;
  count: number;
  isPublished: boolean;
};

export type AdminOverviewAnalytics = {
  categoryBreakdown: CategoryBreakdownItem[];
  availabilityBreakdown: AvailabilitySegment[];
  priceBuckets: PriceBucket[];
  collectionBreakdown: CollectionBreakdownItem[];
  averagePriceEtb: number;
  totalCatalogValueEtb: number;
  subscriberCount: number;
  teamCount: number;
};

export async function getAdminOverviewData(): Promise<{
  stats: AdminOverviewStats;
  recentProducts: AdminProductSummary[];
  analytics: AdminOverviewAnalytics;
  permissionError: string | null;
}> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const [productsRes, categoriesRes, collectionsRes, subsRes, teamRes] =
    await Promise.all([
      getAdminProducts(),
      getAdminCategories(),
      getAdminCollections(),
      sb
        .from("newsletter_subscribers")
        .select("id", { count: "exact", head: true }),
      sb.from("admin_users").select("user_id", { count: "exact", head: true }),
    ]);

  const permissionError =
    productsRes.permissionError ||
    categoriesRes.permissionError ||
    collectionsRes.permissionError;

  const products = productsRes.data;
  const categories = categoriesRes.data;
  const collections = collectionsRes.data;

  const inStockProducts = products.filter((p) => p.availability === "In Stock").length;
  const onRequestProducts = products.filter((p) => p.availability === "On Request").length;
  const soldOutProducts = products.filter((p) => p.availability === "Sold Out").length;

  const stats: AdminOverviewStats = {
    totalProducts: products.length,
    publishedProducts: products.filter((p) => p.isPublished).length,
    hiddenProducts: products.filter((p) => !p.isPublished).length,
    inStockProducts,
    onRequestProducts,
    soldOutProducts,
    featuredProducts: products.filter((p) => p.featured).length,
    newArrivals: products.filter((p) => p.newArrival).length,
    totalCategories: categories.length,
    totalCollections: collections.length,
    publishedCollections: collections.filter((c) => c.isPublished).length,
  };

  // Category breakdown (product count & combined value)
  const categoryStats = new Map<string, CategoryBreakdownItem>();
  for (const cat of categories) {
    categoryStats.set(cat.id, {
      id: cat.id,
      name: cat.name,
      count: 0,
      totalValueEtb: 0,
    });
  }
  for (const product of products) {
    const existing = categoryStats.get(product.categoryId);
    if (existing) {
      existing.count += 1;
      existing.totalValueEtb += product.priceEtb;
    } else {
      categoryStats.set(product.categoryId, {
        id: product.categoryId,
        name: product.categoryName,
        count: 1,
        totalValueEtb: product.priceEtb,
      });
    }
  }
  const categoryBreakdown = Array.from(categoryStats.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );

  // Availability donut segments
  const availabilityBreakdown: AvailabilitySegment[] = [
    { label: "In Stock", count: inStockProducts, color: "#2b4233" },
    { label: "On Request", count: onRequestProducts, color: "#b87558" },
    { label: "Sold Out", count: soldOutProducts, color: "#c9bfb0" },
  ];

  // Price distribution buckets (ETB)
  const priceBuckets: PriceBucket[] = [
    {
      label: "< 30k",
      count: products.filter((p) => p.priceEtb < 30000).length,
    },
    {
      label: "30k–60k",
      count: products.filter((p) => p.priceEtb >= 30000 && p.priceEtb < 60000).length,
    },
    {
      label: "60k–100k",
      count: products.filter((p) => p.priceEtb >= 60000 && p.priceEtb < 100000).length,
    },
    {
      label: "100k+",
      count: products.filter((p) => p.priceEtb >= 100000).length,
    },
  ];

  const collectionBreakdown: CollectionBreakdownItem[] = [...collections]
    .map((c) => ({
      id: c.id,
      name: c.name,
      count: c.productCount,
      isPublished: c.isPublished,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const totalCatalogValueEtb = products.reduce((sum, p) => sum + p.priceEtb, 0);
  const averagePriceEtb =
    products.length > 0 ? Math.round(totalCatalogValueEtb / products.length) : 0;

  const recentProducts = [...products]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  return {
    stats,
    recentProducts,
    analytics: {
      categoryBreakdown,
      availabilityBreakdown,
      priceBuckets,
      collectionBreakdown,
      averagePriceEtb,
      totalCatalogValueEtb,
      subscriberCount: subsRes.error ? 0 : subsRes.count ?? 0,
      teamCount: teamRes.error ? 0 : teamRes.count ?? 0,
    },
    permissionError,
  };
}
