"use client";

import { useState } from "react";
import type { ProductColorOption } from "@/types/catalog";
import styles from "@/app/shop/[slug]/product-detail.module.css";

type ProductColorSelectorProps = {
  options: ProductColorOption[];
  defaultColor: string;
};

export function ProductColorSelector({
  options,
  defaultColor,
}: ProductColorSelectorProps) {
  const [selectedColor, setSelectedColor] = useState(defaultColor);

  return (
    <div className={styles.optionBlock}>
      <p className={styles.specLabel}>
        Finish color: <span className={styles.selectedValue}>{selectedColor}</span>
      </p>
      <div className={styles.swatches} role="group" aria-label="Color options">
        {options.map((option) => {
          const isSelected = option.name === selectedColor;
          return (
            <button
              key={option.name}
              type="button"
              className={`${styles.swatchButton} ${
                isSelected ? styles.swatchSelected : ""
              }`}
              onClick={() => setSelectedColor(option.name)}
              aria-label={`Select color ${option.name}`}
              aria-pressed={isSelected}
              title={option.name}
            >
              <span
                className={styles.swatchFill}
                style={{ backgroundColor: option.swatchHex }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
