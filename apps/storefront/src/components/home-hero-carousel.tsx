"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { formatCatalogPrice } from "@/data/products";
import type { Product } from "@/types/catalog";
import styles from "./home-hero-carousel.module.css";

type HomeHeroCarouselProps = {
  products: (Product & { heroImage: string })[];
};

function ArrowIcon({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={direction === "previous" ? styles.arrowPrevious : undefined}
    >
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export function HomeHeroCarousel({ products }: HomeHeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (products.length === 0) {
    return (
      <section className={styles.hero} aria-label="FORMA furniture">
        <div className={styles.stage}>
          <h1 className={styles.headline} id="hero-title">
            <span>Form meets</span> living.
          </h1>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Furniture · Form · Living</p>
            <p className={styles.introText}>
              Furniture with considered form, made to find its place in everyday life.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primaryAction} href="/shop">
                Shop collection
              </Link>
              <Link className={styles.secondaryAction} href="/3d-experience">
                Explore 3D
                <ArrowIcon direction="next" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const product = products[activeIndex] ?? products[0];
  const previousIndex = (activeIndex - 1 + products.length) % products.length;
  const nextIndex = (activeIndex + 1) % products.length;

  function showProduct(index: number) {
    setActiveIndex((index + products.length) % products.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showProduct(previousIndex);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showProduct(nextIndex);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const startX = touchStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (startX === null || endX === undefined) return;

    const difference = endX - startX;
    if (Math.abs(difference) < 45) return;
    showProduct(difference < 0 ? nextIndex : previousIndex);
  }

  return (
    <section
      className={styles.hero}
      aria-label="Featured FORMA furniture"
      aria-roledescription={products.length > 1 ? "carousel" : undefined}
      onKeyDown={products.length > 1 ? handleKeyDown : undefined}
      onTouchStart={products.length > 1 ? handleTouchStart : undefined}
      onTouchEnd={products.length > 1 ? handleTouchEnd : undefined}
    >
      <div className={styles.stage}>
        <h1 className={styles.headline} id="hero-title">
          <span>Form meets</span> living.
        </h1>

        <div className={styles.productStage} aria-live="polite" aria-atomic="true">
          <Link
            className={styles.mainProductLink}
            href={`/shop/${product.slug}`}
            aria-label={`View ${product.name}`}
          >
            <Image
              key={product.id}
              className={styles.mainProductImage}
              src={product.heroImage}
              alt={product.imageAlt}
              fill
              preload={activeIndex === 0}
              sizes="(max-width: 640px) 100vw, (max-width: 1023px) 78vw, 62vw"
            />
          </Link>
          <span className={styles.materialNote}>
            <span className={styles.noteRule} aria-hidden="true" />
            {product.material}
          </span>
        </div>

        <div className={styles.intro}>
          <p className={styles.eyebrow}>Furniture · Form · Living</p>
          <p className={styles.introText}>
            Furniture with considered form, made to find its place in everyday life.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} href="/shop">
              Shop collection
            </Link>
            <Link className={styles.secondaryAction} href="/3d-experience">
              Explore 3D
              <ArrowIcon direction="next" />
            </Link>
          </div>
        </div>

        <aside className={styles.productSelector} aria-label="Current featured product">
          <Link className={styles.productPreview} href={`/shop/${product.slug}`}>
            <div className={styles.thumbnailFrame}>
              <Image
                src={product.heroImage}
                alt=""
                aria-hidden="true"
                fill
                sizes="88px"
                className={styles.thumbnail}
              />
            </div>
            <span className={styles.productCopy}>
              <span className={styles.productLabel}>Featured piece</span>
              <span className={styles.productName}>{product.name}</span>
              <span className={styles.productPrice}>{formatCatalogPrice(product.price)}</span>
            </span>
          </Link>

          {products.length > 1 ? (
            <div className={styles.controls} aria-label="Featured product controls">
              <button
                type="button"
                className={styles.controlButton}
                aria-label={`Previous featured product: ${products[previousIndex].name}`}
                onClick={() => showProduct(previousIndex)}
              >
                <ArrowIcon direction="previous" />
              </button>
              <span className={styles.counter} aria-live="off">
                {String(activeIndex + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className={styles.controlButton}
                aria-label={`Next featured product: ${products[nextIndex].name}`}
                onClick={() => showProduct(nextIndex)}
              >
                <ArrowIcon direction="next" />
              </button>
            </div>
          ) : null}
        </aside>

        {products.length > 1 ? (
          <div className={styles.pagination} role="group" aria-label="Choose a featured product">
            {products.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.paginationButton} ${index === activeIndex ? styles.paginationActive : ""}`}
                aria-label={`Show ${item.name}`}
                aria-pressed={index === activeIndex}
                onClick={() => showProduct(index)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
