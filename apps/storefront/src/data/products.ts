import type { Product, Product3DConfig } from "@/types/catalog";

export type ProductWith3D = Product & {
  model3D: Product3DConfig;
  has3DModel: true;
};

export const CATALOG_CURRENCY = "ETB";

export function formatCatalogPrice(amount: number): string {
  return `${new Intl.NumberFormat("en-US").format(amount)} ${CATALOG_CURRENCY}`;
}

export function isProductWith3D(product: Product): product is ProductWith3D {
  return Boolean(product.model3D?.modelUrl.trim());
}
