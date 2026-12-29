"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { slugify, type AvailabilityStatus } from "@/lib/catalog-types";
import { createAdminServiceClient } from "@/lib/supabase/admin";

export type ActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
};

function friendlyDbError(error: { code?: string; message?: string } | null): string {
  if (!error) return "Database operation failed.";
  if (error.code === "42501") {
    return "Missing service_role permissions. Run supabase/migrations/20261229224500_grant_service_role_catalog_admin.sql in Supabase SQL Editor.";
  }
  if (error.code === "23505") {
    return "A record with that slug, SKU, or name already exists.";
  }
  if (error.code === "23503") {
    return "This record is still linked to existing products and cannot be deleted.";
  }
  return error.message || "Unexpected database error.";
}

function revalidateCatalog() {
  revalidatePath("/dashboard");
  revalidatePath("/products");
  revalidatePath("/collections");
  revalidatePath("/categories");
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function toggleProductFieldAction(
  productId: string,
  field: "is_published" | "featured" | "new_arrival",
  nextValue: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const { error } = await sb
    .from("products")
    .update({ [field]: nextValue })
    .eq("id", productId);

  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true };
}

export async function updateProductAvailabilityAction(
  productId: string,
  availability: AvailabilityStatus,
): Promise<ActionResult> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  if (!["In Stock", "On Request", "Sold Out"].includes(availability)) {
    return { ok: false, error: "Invalid availability status." };
  }

  const { error } = await sb
    .from("products")
    .update({ availability })
    .eq("id", productId);

  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true };
}

export async function deleteProductAction(productId: string): Promise<ActionResult> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const { error } = await sb.from("products").delete().eq("id", productId);
  if (error) return { ok: false, error: friendlyDbError(error) };

  revalidateCatalog();
  return { ok: true, message: "Product deleted." };
}

type SaveImageInput = { url: string; alt: string; isPrimary: boolean };
type SaveFinishInput = { name: string; swatchHex: string; isDefault: boolean };

export type SaveProductInput = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  priceEtb: number;
  originalPriceEtb: number | null;
  availability: AvailabilityStatus;
  material: string;
  finishSummary: string;
  dimensions: string;
  shortDescription: string;
  fullDescription: string;
  featured: boolean;
  newArrival: boolean;
  isPublished: boolean;
  releasedOrder: number;
  collectionIds: string[];
  images: SaveImageInput[];
  finishes: SaveFinishInput[];
};

export async function saveProductAction(input: SaveProductInput): Promise<ActionResult> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const name = input.name.trim();
  const slug = slugify(input.slug || name);
  const sku = input.sku.trim().toUpperCase();
  if (!name || !slug || !sku || !input.categoryId) {
    return { ok: false, error: "Name, slug, SKU, and category are required." };
  }

  const priceEtb = Math.round(Number(input.priceEtb));
  if (!Number.isFinite(priceEtb) || priceEtb < 0) {
    return { ok: false, error: "Price must be a non-negative whole number in ETB." };
  }

  const rawOrig =
    input.originalPriceEtb === null ? null : Math.round(Number(input.originalPriceEtb));
  if (rawOrig !== null && (!Number.isFinite(rawOrig) || rawOrig <= priceEtb)) {
    return {
      ok: false,
      error: "Original price must be empty or strictly greater than the current price.",
    };
  }

  const cleanImages = input.images
    .map((img) => ({
      url: img.url.trim(),
      alt: img.alt.trim() || name,
      isPrimary: Boolean(img.isPrimary),
    }))
    .filter((img) => img.url.length > 0);

  if (cleanImages.length === 0) {
    return { ok: false, error: "Add at least one product image URL." };
  }
  if (!cleanImages.some((img) => img.isPrimary)) {
    cleanImages[0].isPrimary = true;
  }

  const cleanFinishes = input.finishes
    .map((finish) => ({
      name: finish.name.trim(),
      swatchHex: finish.swatchHex.trim().toUpperCase(),
      isDefault: Boolean(finish.isDefault),
    }))
    .filter((finish) => finish.name.length > 0);

  for (const finish of cleanFinishes) {
    if (!/^#[0-9A-F]{6}$/.test(finish.swatchHex)) {
      return {
        ok: false,
        error: `Finish "${finish.name}" must use a 6-digit hex color like #765B46.`,
      };
    }
  }
  if (cleanFinishes.length > 0 && !cleanFinishes.some((f) => f.isDefault)) {
    cleanFinishes[0].isDefault = true;
  }

  const payload = {
    name,
    slug,
    sku,
    category_id: input.categoryId,
    price_etb: priceEtb,
    original_price_etb: rawOrig,
    availability: input.availability,
    material: input.material.trim(),
    finish_summary: input.finishSummary.trim(),
    dimensions: input.dimensions.trim(),
    short_description: input.shortDescription.trim(),
    full_description: input.fullDescription.trim(),
    featured: Boolean(input.featured),
    new_arrival: Boolean(input.newArrival),
    is_published: Boolean(input.isPublished),
    released_order: Number.isFinite(input.releasedOrder) ? Math.round(input.releasedOrder) : 0,
  };

  let productId = input.id;

  if (productId) {
    const { error } = await sb.from("products").update(payload).eq("id", productId);
    if (error) return { ok: false, error: friendlyDbError(error) };
  } else {
    const { data, error } = await sb
      .from("products")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) return { ok: false, error: friendlyDbError(error) };
    productId = String(data.id);
  }

  // Replace images cleanly
  const { error: delImgErr } = await sb
    .from("product_images")
    .delete()
    .eq("product_id", productId);
  if (delImgErr) return { ok: false, error: friendlyDbError(delImgErr) };

  const { error: insImgErr } = await sb.from("product_images").insert(
    cleanImages.map((img, idx) => ({
      product_id: productId,
      url: img.url,
      alt: img.alt,
      sort_order: idx,
      is_primary: img.isPrimary && cleanImages.findIndex((i) => i.isPrimary) === idx,
    })),
  );
  if (insImgErr) return { ok: false, error: friendlyDbError(insImgErr) };

  // Replace finishes cleanly
  const { error: delFinErr } = await sb
    .from("product_finishes")
    .delete()
    .eq("product_id", productId);
  if (delFinErr) return { ok: false, error: friendlyDbError(delFinErr) };

  if (cleanFinishes.length > 0) {
    const { error: insFinErr } = await sb.from("product_finishes").insert(
      cleanFinishes.map((finish, idx) => ({
        product_id: productId,
        name: finish.name,
        swatch_hex: finish.swatchHex,
        sort_order: idx,
        is_default:
          finish.isDefault && cleanFinishes.findIndex((f) => f.isDefault) === idx,
      })),
    );
    if (insFinErr) return { ok: false, error: friendlyDbError(insFinErr) };
  }

  // Replace collection links cleanly
  const { error: delColErr } = await sb
    .from("product_collections")
    .delete()
    .eq("product_id", productId);
  if (delColErr) return { ok: false, error: friendlyDbError(delColErr) };

  const uniqueCollectionIds = Array.from(new Set(input.collectionIds.filter(Boolean)));
  if (uniqueCollectionIds.length > 0) {
    const { error: insColErr } = await sb.from("product_collections").insert(
      uniqueCollectionIds.map((collectionId, idx) => ({
        product_id: productId,
        collection_id: collectionId,
        sort_order: idx,
      })),
    );
    if (insColErr) return { ok: false, error: friendlyDbError(insColErr) };
  }

  revalidateCatalog();
  revalidatePath(`/products/${productId}`);
  if (!input.id) {
    redirect(`/products/${productId}?saved=1`);
  }
  return { ok: true, message: "Product saved successfully." };
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export async function createCategoryAction(
  name: string,
  sortOrder: number,
): Promise<ActionResult> {
  await requireAdmin();
  const cleanName = name.trim();
  const slug = slugify(cleanName);
  if (!cleanName || !slug) {
    return { ok: false, error: "Category name is required." };
  }

  const sb = createAdminServiceClient();
  const { error } = await sb.from("categories").insert({
    name: cleanName,
    slug,
    sort_order: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 0,
  });

  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true, message: "Category created." };
}

export async function updateCategoryAction(
  id: string,
  name: string,
  sortOrder: number,
): Promise<ActionResult> {
  await requireAdmin();
  const cleanName = name.trim();
  const slug = slugify(cleanName);
  if (!cleanName || !slug) {
    return { ok: false, error: "Category name is required." };
  }

  const sb = createAdminServiceClient();
  const { error } = await sb
    .from("categories")
    .update({
      name: cleanName,
      slug,
      sort_order: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 0,
    })
    .eq("id", id);

  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true, message: "Category updated." };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  const sb = createAdminServiceClient();
  const { error } = await sb.from("categories").delete().eq("id", id);
  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true, message: "Category deleted." };
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

export type SaveCollectionInput = {
  id?: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  editorialIntro: string;
  imageUrl: string;
  imageAlt: string;
  orientation: "landscape" | "portrait";
  sortOrder: number;
  isPublished: boolean;
};

export async function saveCollectionAction(
  input: SaveCollectionInput,
): Promise<ActionResult> {
  await requireAdmin();
  const name = input.name.trim();
  const slug = slugify(input.slug || name);
  if (!name || !slug || !input.imageUrl.trim()) {
    return { ok: false, error: "Name, slug, and image URL are required." };
  }

  const sb = createAdminServiceClient();
  const payload = {
    name,
    slug,
    subtitle: input.subtitle.trim(),
    description: input.description.trim(),
    editorial_intro: input.editorialIntro.trim(),
    image_url: input.imageUrl.trim(),
    image_alt: input.imageAlt.trim() || name,
    orientation: input.orientation === "portrait" ? "portrait" : "landscape",
    sort_order: Number.isFinite(input.sortOrder) ? Math.round(input.sortOrder) : 0,
    is_published: Boolean(input.isPublished),
  };

  const { error } = input.id
    ? await sb.from("collections").update(payload).eq("id", input.id)
    : await sb.from("collections").insert(payload);

  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true, message: input.id ? "Collection updated." : "Collection created." };
}

export async function toggleCollectionPublishedAction(
  id: string,
  isPublished: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  const sb = createAdminServiceClient();
  const { error } = await sb
    .from("collections")
    .update({ is_published: isPublished })
    .eq("id", id);
  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true };
}

export async function deleteCollectionAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  const sb = createAdminServiceClient();
  const { error } = await sb.from("collections").delete().eq("id", id);
  if (error) return { ok: false, error: friendlyDbError(error) };
  revalidateCatalog();
  return { ok: true, message: "Collection deleted." };
}
