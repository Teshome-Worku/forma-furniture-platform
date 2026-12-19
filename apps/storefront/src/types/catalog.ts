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

export type Vector3Tuple = [number, number, number];

export type Product3DCameraConfig = {
  position: Vector3Tuple;
  target: Vector3Tuple;
  fov?: number;
  minDistance?: number;
  maxDistance?: number;
};

export type Product3DVariant = {
  id: string;
  label: string;
  gltfVariantName?: string;
  swatchHex?: string;
};

export type Product3DConfig = {
  modelUrl: string;
  scale?: number | Vector3Tuple;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  camera: Product3DCameraConfig;
  variants?: Product3DVariant[];
  arSupported: boolean;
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
  /** Single source of truth for 3D model support; `has3DModel` is derived from this config. */
  model3D?: Product3DConfig;
  /** Derived convenience flag (`Boolean(model3D)`) to prevent conflicting sources of truth. */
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
