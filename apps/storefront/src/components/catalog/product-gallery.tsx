"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./product-gallery.module.css";

type GalleryImage = {
  src: string;
  alt: string;
};

type ProductGalleryProps = {
  images: GalleryImage[];
  productName: string;
};

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] ?? images[0];

  if (!activeImage) return null;

  return (
    <div
      className={`${styles.gallery} ${
        images.length > 1 ? styles.galleryWithThumbnails : ""
      }`}
    >
      <div className={styles.mainFrame}>
        <Image
          className={styles.mainImage}
          src={activeImage.src}
          alt={activeImage.alt}
          fill
          priority
          sizes="(max-width: 1023px) 92vw, 48vw"
        />
      </div>

      {images.length > 1 ? (
        <div
          className={styles.thumbnails}
          role="group"
          aria-label={`${productName} image gallery`}
        >
          {images.map((image, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={`${image.src}-${index}`}
                type="button"
                className={`${styles.thumbnailButton} ${
                  isActive ? styles.thumbnailActive : ""
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={`View image ${index + 1} of ${images.length}`}
                aria-pressed={isActive}
              >
                <Image
                  className={styles.thumbnailImage}
                  src={image.src}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="96px"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
