"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { Product } from "@/types/catalog";
import styles from "./home-hero-carousel.module.css";

type HomeHeroCarouselProps = {
  products: (Product & { heroImage: string })[];
};

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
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
      <section className={styles.hero} aria-label="ZED Furniture">
        <div className={styles.stage}>
          <h1 className={styles.headline} id="hero-title">
            <span>Meet ZED</span> Furniture.
          </h1>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>ZED Furniture · Addis Ababa</p>
            <p className={styles.introText}>
              Contemporary furniture crafted in solid walnut, natural oak, and
              woven bouclé — built for modern living and previewed in 3D.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primaryAction} href="/shop">
                Shop collection
              </Link>
              <Link className={styles.secondaryAction} href="/3d-experience">
                Explore 3D showroom
                <ArrowIcon />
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
      aria-label="Featured ZED Furniture"
      aria-roledescription={products.length > 1 ? "carousel" : undefined}
      onKeyDown={products.length > 1 ? handleKeyDown : undefined}
      onTouchStart={products.length > 1 ? handleTouchStart : undefined}
      onTouchEnd={products.length > 1 ? handleTouchEnd : undefined}
    >
      <div className={styles.stage}>
        <h1 className={styles.headline} id="hero-title">
          <span>Meet ZED</span> Furniture.
        </h1>

        <div className={styles.productStage} aria-live="polite" aria-atomic="true">
          <div className={styles.mainProductFrame}>
            <span className={styles.mainProductMedia}>
              <Image
                key={product.id}
                className={styles.mainProductImage}
                src={product.heroImage}
                alt={product.imageAlt}
                fill
                preload={activeIndex === 0}
                sizes="(max-width: 639px) 150vw, (max-width: 1023px) 110vw, 75vw"
              />
            </span>
          </div>
        </div>

        <div className={styles.intro}>
          <p className={styles.eyebrow}>ZED Furniture · Addis Ababa</p>
          <p className={styles.introText}>
            Contemporary furniture crafted in solid walnut, natural oak, and
            woven bouclé — built for modern living and previewed in 3D.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} href="/shop">
              Shop collection
            </Link>
            <Link className={styles.secondaryAction} href="/3d-experience">
              Explore 3D showroom
              <ArrowIcon />
            </Link>
          </div>
        </div>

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
