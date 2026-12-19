"use client";

import { useStorefrontStore } from "@/components/providers/storefront-store-provider";
import styles from "./wishlist-button.module.css";

type WishlistButtonProps = {
  productId: string;
  productName: string;
  variant?: "icon" | "outline";
};

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      aria-hidden="true"
    >
      <path d="M20.2 8.8c0 4.2-8.2 10-8.2 10s-8.2-5.8-8.2-10a4.2 4.2 0 0 1 8.2-1.3 4.2 4.2 0 0 1 8.2 1.3Z" />
    </svg>
  );
}

export function WishlistButton({
  productId,
  productName,
  variant = "icon",
}: WishlistButtonProps) {
  const { isHydrated, isInWishlist, toggleWishlist } = useStorefrontStore();
  const saved = isHydrated && isInWishlist(productId);

  if (variant === "outline") {
    return (
      <button
        type="button"
        className={`${styles.outlineButton} ${
          saved ? styles.outlineSaved : ""
        }`}
        aria-pressed={saved}
        onClick={() => toggleWishlist(productId)}
      >
        <HeartIcon filled={saved} />
        <span>{saved ? "Saved in wishlist" : "Save to wishlist"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`${styles.iconButton} ${saved ? styles.iconSaved : ""}`}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${productName} from wishlist`
          : `Save ${productName} to wishlist`
      }
      onClick={() => toggleWishlist(productId)}
    >
      <HeartIcon filled={saved} />
    </button>
  );
}
