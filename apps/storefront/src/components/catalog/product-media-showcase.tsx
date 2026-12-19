"use client";

import { useState } from "react";
import { Product3DViewerLoader } from "@/components/showroom/product-3d-viewer-loader";
import type { Product3DConfig } from "@/types/catalog";
import { ProductGallery } from "./product-gallery";
import styles from "./product-media-showcase.module.css";

type GalleryImage = {
  src: string;
  alt: string;
};

type ProductMediaShowcaseProps = {
  images: GalleryImage[];
  productName: string;
  fallbackImage: string;
  fallbackAlt: string;
  model3D?: Product3DConfig;
};

export function ProductMediaShowcase({
  images,
  productName,
  fallbackImage,
  fallbackAlt,
  model3D,
}: ProductMediaShowcaseProps) {
  const [mode, setMode] = useState<"photos" | "3d">("photos");

  if (!model3D) {
    return <ProductGallery images={images} productName={productName} />;
  }

  return (
    <div className={styles.showcase}>
      <div
        className={styles.modeTabs}
        role="group"
        aria-label={`${productName} viewing mode`}
      >
        <button
          type="button"
          className={`${styles.modeButton} ${
            mode === "photos" ? styles.modeActive : ""
          }`}
          aria-pressed={mode === "photos"}
          onClick={() => setMode("photos")}
        >
          Studio photos ({images.length})
        </button>
        <button
          type="button"
          className={`${styles.modeButton} ${
            mode === "3d" ? styles.modeActive : ""
          }`}
          aria-pressed={mode === "3d"}
          onClick={() => setMode("3d")}
        >
          Interactive 3D view
        </button>
      </div>

      {mode === "3d" ? (
        <Product3DViewerLoader
          config={model3D}
          productName={productName}
          fallbackImage={fallbackImage}
          fallbackAlt={fallbackAlt}
          aspectVariant="gallery"
        />
      ) : (
        <ProductGallery images={images} productName={productName} />
      )}
    </div>
  );
}
