"use client";

import type { ProductColorOption } from "@/types/catalog";
import styles from "./finish-color-selector.module.css";

type FinishColorSelectorProps = {
  options: ProductColorOption[];
  selectedColor: string | null;
  onSelectColor: (colorName: string) => void;
  placeholderLabel?: string;
  compact?: boolean;
  groupLabel?: string;
};

export function FinishColorSelector({
  options,
  selectedColor,
  onSelectColor,
  placeholderLabel = "Select a finish",
  compact = false,
  groupLabel = "Finish color options",
}: FinishColorSelectorProps) {
  if (options.length === 0) return null;

  return (
    <div className={compact ? styles.blockCompact : styles.block}>
      <p className={styles.label}>
        Finish color:{" "}
        <span
          className={
            selectedColor ? styles.selectedValue : styles.unselectedValue
          }
        >
          {selectedColor ?? placeholderLabel}
        </span>
      </p>

      <div className={styles.swatches} role="group" aria-label={groupLabel}>
        {options.map((option) => {
          const isSelected = option.name === selectedColor;
          return (
            <button
              key={option.name}
              type="button"
              className={`${styles.swatchButton} ${
                compact ? styles.swatchButtonCompact : ""
              } ${isSelected ? styles.swatchSelected : ""}`}
              onClick={() => onSelectColor(option.name)}
              aria-label={`Select finish color ${option.name}`}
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
