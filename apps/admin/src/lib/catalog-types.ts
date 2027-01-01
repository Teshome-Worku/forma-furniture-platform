export type AvailabilityStatus = "In Stock" | "On Request" | "Sold Out";

export type AdminCategory = {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
  productCount: number;
};

export type AdminCollection = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  editorialIntro: string;
  imageUrl: string;
  imageAlt: string;
  orientation: "landscape" | "portrait";
  sortOrder: number;
  isPublished: boolean;
  productCount: number;
};

export type AdminProductImage = {
  id?: string;
  url: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
};

export type AdminProductFinish = {
  id?: string;
  name: string;
  swatchHex: string;
  isDefault: boolean;
  sortOrder: number;
};

export type AdminProductSummary = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName: string;
  priceEtb: number;
  originalPriceEtb: number | null;
  availability: AvailabilityStatus;
  material: string;
  featured: boolean;
  newArrival: boolean;
  isPublished: boolean;
  releasedOrder: number;
  primaryImageUrl: string | null;
  primaryImageAlt: string;
  collectionIds: string[];
  updatedAt: string;
};

export type AdminProductDetail = AdminProductSummary & {
  shortDescription: string;
  fullDescription: string;
  finishSummary: string;
  dimensions: string;
  images: AdminProductImage[];
  finishes: AdminProductFinish[];
};

export type AdminOverviewStats = {
  totalProducts: number;
  publishedProducts: number;
  hiddenProducts: number;
  inStockProducts: number;
  onRequestProducts: number;
  soldOutProducts: number;
  featuredProducts: number;
  newArrivals: number;
  totalCategories: number;
  totalCollections: number;
  publishedCollections: number;
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatEtb(amount: number): string {
  return `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)} ETB`;
}

export const STOREFRONT_3D_MODEL_SLUGS: ReadonlySet<string> = new Set([
  "contemporary-sofa",
  "sculpted-lounge-chair",
]);

export function has3DModelSlug(slug: string): boolean {
  return STOREFRONT_3D_MODEL_SLUGS.has(slug);
}

export function getStorefrontUrl(path = ""): string {
  const storefrontBase = (
    process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  if (!path) return storefrontBase;
  return `${storefrontBase}${path.startsWith("/") ? path : `/${path}`}`;
}

export function resolveAdminImageUrl(url: string): string {
  if (!url) return "";
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) {
    return url;
  }
  return getStorefrontUrl(url);
}
