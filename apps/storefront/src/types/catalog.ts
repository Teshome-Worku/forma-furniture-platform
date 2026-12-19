export type ProductAvailability = "In Stock" | "Sold Out" | "On Request";

export type ProductCategory =
  | "Sofas"
  | "Lounge Chairs"
  | "Dining Chairs"
  | "Dining Tables"
  | "Coffee Tables"
  | "Side Tables"
  | "Beds"
  | "Bedroom Furniture"
  | "Storage Furniture"
  | "Lighting & Objects";

export type CollectionSlug =
  | "living-room"
  | "sofas-seating"
  | "dining"
  | "bedroom";

export type ProductColorOption = {
  name: string;
  swatchHex: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: ProductCategory;
  collectionSlugs: CollectionSlug[];
  /** Demonstration catalog price in ETB; replace with real pricing from Supabase later. */
  price: number;
  /** Optional original demonstration price in ETB when the piece has a seasonal reduction. */
  originalPrice?: number;
  availability: ProductAvailability;
  image: string;
  imageAlt: string;
  images: {
    src: string;
    alt: string;
  }[];
  material: string;
  finish: string;
  color: string;
  colorOptions: ProductColorOption[];
  dimensions: string;
  sku: string;
  featured: boolean;
  newArrival: boolean;
  has3DModel: boolean;
  releasedOrder: number;
};

export type Collection = {
  slug: CollectionSlug;
  name: string;
  subtitle: string;
  description: string;
  editorialIntro: string;
  image: string;
  imageAlt: string;
  orientation: "landscape" | "portrait";
};

export type CatalogSortOption =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "name-asc";

export type PriceRangeKey =
  | "all"
  | "under-35000"
  | "35000-80000"
  | "80000-140000"
  | "over-140000";
