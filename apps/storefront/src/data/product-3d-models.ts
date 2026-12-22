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
  "contemporary-sofa": {
    modelUrl: "/models/contemporary-sofa.glb",
    scale: 1,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    camera: {
      position: [1.65, 0.88, 2.08],
      target: [0, 0.36, 0],
      fov: 34,
      minDistance: 1.25,
      maxDistance: 4.5,
    },
    arSupported: false,
  },
  "sculpted-lounge-chair": {
    modelUrl: "/models/sculpted-lounge-chair.glb",
    scale: 0.84,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    camera: {
      position: [1.18, 0.72, 1.38],
      target: [0, 0.36, 0],
      fov: 34,
      minDistance: 0.95,
      maxDistance: 2.8,
    },
    arSupported: false,
  },
};

export function getProduct3DConfig(slug: string): Product3DConfig | undefined {
  return product3DRegistry[slug];
}
