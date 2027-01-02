"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useStorefrontStore } from "@/components/providers/storefront-store-provider";
import styles from "./storefront-header.module.css";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 4.2 4.2" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function HeartIcon({ filled = false }: { filled?: boolean }) {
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

function TrackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.75 4.25 7v10L12 21.25 19.75 17V7L12 2.75Z" />
      <path d="M4.25 7 12 11.25 19.75 7M12 11.25v10" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5.2 8.5h13.6l1 11H4.2l1-11Z" />
      <path d="M9 9V6.8a3 3 0 0 1 6 0V9" />
    </svg>
  );
}

export function HeaderActions() {
  const pathname = usePathname();
  const router = useRouter();
  const { isHydrated, wishlistCount, bagItemCount } = useStorefrontStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const shownWishlistCount = mounted && isHydrated ? wishlistCount : 0;
  const shownBagCount = mounted && isHydrated ? bagItemCount : 0;
  const isWishlistActive = pathname === "/wishlist" || pathname.startsWith("/wishlist/");
  const isBagActive = pathname === "/bag" || pathname.startsWith("/bag/");
  const isTrackActive = pathname === "/orders/track" || pathname.startsWith("/orders/");

  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        toggleRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        toggleRef.current &&
        !toggleRef.current.contains(target)
      ) {
        setSearchOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [searchOpen]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  }

  return (
    <>
      <button
        ref={toggleRef}
        className={`${styles.iconButton} ${searchOpen ? styles.iconButtonActive : ""}`}
        type="button"
        aria-label={searchOpen ? "Close search" : "Search furniture"}
        aria-expanded={searchOpen}
        aria-controls="header-search-panel"
        onClick={() => setSearchOpen((open) => !open)}
      >
        {searchOpen ? <CloseIcon /> : <SearchIcon />}
      </button>

      {searchOpen ? (
        <div
          id="header-search-panel"
          ref={panelRef}
          className={styles.searchPanel}
          role="search"
          aria-label="Search catalog"
        >
          <form className={styles.searchForm} onSubmit={handleSubmit}>
            <span className={styles.searchFormIcon} aria-hidden="true">
              <SearchIcon />
            </span>
            <label className={styles.visuallyHidden} htmlFor="header-search-input">
              Search furniture, material, or SKU
            </label>
            <input
              ref={inputRef}
              id="header-search-input"
              className={styles.searchInput}
              type="search"
              placeholder="Search sofas, walnut tables, chairs, SKU…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                type="button"
                className={styles.searchClear}
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
              >
                ×
              </button>
            ) : null}
            <button type="submit" className={styles.searchSubmit}>
              Search
            </button>
          </form>
        </div>
      ) : null}

      <Link
        href="/orders/track"
        className={`${styles.iconButton} ${isTrackActive ? styles.iconButtonActive : ""}`}
        aria-current={isTrackActive ? "page" : undefined}
        aria-label="Track order"
        title="Track order"
      >
        <TrackIcon />
      </Link>

      <Link
        href="/wishlist"
        className={`${styles.iconButton} ${isWishlistActive ? styles.iconButtonActive : ""}`}
        aria-current={isWishlistActive ? "page" : undefined}
        aria-label={
          shownWishlistCount > 0
            ? `Wishlist, ${shownWishlistCount} saved ${
                shownWishlistCount === 1 ? "piece" : "pieces"
              }`
            : "Wishlist"
        }
      >
        <HeartIcon filled={shownWishlistCount > 0 || isWishlistActive} />
        {shownWishlistCount > 0 ? (
          <span
            className={`${styles.badge} ${isWishlistActive ? styles.badgeActive : ""}`}
            aria-hidden="true"
          >
            {shownWishlistCount > 99 ? "99+" : shownWishlistCount}
          </span>
        ) : null}
      </Link>

      <Link
        href="/bag"
        className={`${styles.iconButton} ${isBagActive ? styles.iconButtonActive : ""}`}
        aria-current={isBagActive ? "page" : undefined}
        aria-label={
          shownBagCount > 0
            ? `Shopping bag, ${shownBagCount} ${
                shownBagCount === 1 ? "item" : "items"
              }`
            : "Shopping bag"
        }
      >
        <BagIcon />
        {shownBagCount > 0 ? (
          <span
            className={`${styles.badge} ${isBagActive ? styles.badgeActive : ""}`}
            aria-hidden="true"
          >
            {shownBagCount > 99 ? "99+" : shownBagCount}
          </span>
        ) : null}
      </Link>
    </>
  );
}
