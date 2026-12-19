import type { Product3DConfig } from "@/types/catalog";

/**
 * Product-specific 3D model configurations keyed by product slug.
 *
 * To enable 3D inspection for a new catalog piece later:
 * 1. Save an appropriately licensed `.glb`/`.gltf` file under `public/models/`.
 * 2. Register its `Product3DConfig` entry in `product3DRegistry` below.
 * 3. `products.ts` automatically attaches the config and derives `has3DModel`.
 */
export const product3DRegistry: Record<string, Product3DConfig> = {
  "sculpted-lounge-chair": {
    modelUrl: "/models/sculpted-lounge-chair.glb",
    scale: 1,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    camera: {
      position: [1.28, 0.78, 1.48],
      target: [0, 0.34, 0],
      fov: 34,
      minDistance: 1.05,
      maxDistance: 2.8,
    },
    variants: [
      {
        id: "mango-velvet",
        label: "Terracotta Velvet",
        gltfVariantName: "Mango Velvet",
        swatchHex: "#B87558",
      },
      {
        id: "peacock-velvet",
        label: "Deep Teal Velvet",
        gltfVariantName: "Peacock Velvet",
        swatchHex: "#2F5254",
      },
    ],
    arSupported: false,
  },
};

export function getProduct3DConfig(slug: string): Product3DConfig | undefined {
  return product3DRegistry[slug];
}
