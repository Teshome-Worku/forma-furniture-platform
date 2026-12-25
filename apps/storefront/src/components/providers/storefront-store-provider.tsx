"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/types/catalog";

export type BagItemRecord = {
  productId: string;
  finishColor: string;
  quantity: number;
};

export type ResolvedBagItem = BagItemRecord & {
  product: Product;
  lineTotal: number;
};

type StorefrontStoreContextValue = {
  isHydrated: boolean;
  bagItems: ResolvedBagItem[];
  bagItemCount: number;
  bagSubtotal: number;
  wishlistIds: string[];
  wishlistProducts: Product[];
  wishlistCount: number;
  addToBag: (
    productId: string,
    finishColor?: string,
    quantity?: number,
  ) => { ok: boolean; reason?: string };
  updateBagQuantity: (
    productId: string,
    finishColor: string,
    quantity: number,
  ) => void;
  removeFromBag: (productId: string, finishColor: string) => void;
  clearBag: () => void;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => void;
};

const BAG_STORAGE_KEY = "forma.bag.v1";
const WISHLIST_STORAGE_KEY = "forma.wishlist.v1";
export const MAX_BAG_ITEM_QUANTITY = 20;

const StorefrontStoreContext =
  createContext<StorefrontStoreContextValue | null>(null);

function clampQuantity(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 1;
  const rounded = Math.trunc(value);
  if (rounded < 1) return 1;
  if (rounded > MAX_BAG_ITEM_QUANTITY) return MAX_BAG_ITEM_QUANTITY;
  return rounded;
}

const legacySlugAliases: Record<string, string> = {
  "prod-atelier-curved-sofa": "atelier-curved-modular-sofa",
  "prod-nara-bentwood-chair": "nara-bentwood-lounge-chair",
};

function getCatalogLookup(products: Product[]): Map<string, Product> {
  const lookup = new Map(products.map((product) => [product.id, product]));
  for (const product of products) {
    lookup.set(`prod-${product.slug}`, product);
    for (const [legacyId, slug] of Object.entries(legacySlugAliases)) {
      if (slug === product.slug) lookup.set(legacyId, product);
    }
  }
  return lookup;
}

function sanitizeBagRecords(raw: unknown, products: Product[]): BagItemRecord[] {
  if (!Array.isArray(raw)) return [];
  const lookup = getCatalogLookup(products);
  const merged = new Map<string, BagItemRecord>();

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Partial<BagItemRecord>;
    if (typeof record.productId !== "string") continue;

    const product = lookup.get(record.productId);
    if (!product) {
      if (typeof record.finishColor === "string") {
        merged.set(`${record.productId}::${record.finishColor}`, {
          productId: record.productId,
          finishColor: record.finishColor,
          quantity: clampQuantity(record.quantity),
        });
      }
      continue;
    }
    if (product.availability !== "In Stock") continue;

    const validColor =
      typeof record.finishColor === "string" &&
      product.colorOptions.some((opt) => opt.name === record.finishColor)
        ? record.finishColor
        : product.color;

    const qty = clampQuantity(record.quantity);
    const key = `${product.id}::${validColor}`;
    const existing = merged.get(key);

    if (existing) {
      existing.quantity = clampQuantity(existing.quantity + qty);
    } else {
      merged.set(key, {
        productId: product.id,
        finishColor: validColor,
        quantity: qty,
      });
    }
  }

  return Array.from(merged.values());
}

function sanitizeWishlistIds(raw: unknown, products: Product[]): string[] {
  if (!Array.isArray(raw)) return [];
  const lookup = getCatalogLookup(products);
  const seen = new Set<string>();

  for (const item of raw) {
    if (typeof item === "string") {
      const product = lookup.get(item);
      seen.add(product?.id ?? item);
    }
  }

  return Array.from(seen);
}

function readStoredJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStoredJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode write restrictions.
  }
}

export function StorefrontStoreProvider({ children, products }: { children: ReactNode; products: Product[] }) {
  const lookup = useMemo(() => getCatalogLookup(products), [products]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [bagRecords, setBagRecords] = useState<BagItemRecord[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    // The root Suspense fallback has no catalog yet. Wait for the streamed
    // server catalog before reading and normalizing persisted cart records.
    if (products.length === 0) return;
    const initialBag = sanitizeBagRecords(readStoredJson(BAG_STORAGE_KEY), products);
    const initialWishlist = sanitizeWishlistIds(
      readStoredJson(WISHLIST_STORAGE_KEY),
      products,
    );

    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional client-only hydration from localStorage
    setBagRecords(initialBag);
    setWishlistIds(initialWishlist);
    writeStoredJson(BAG_STORAGE_KEY, initialBag);
    writeStoredJson(WISHLIST_STORAGE_KEY, initialWishlist);
    setIsHydrated(true);

    function handleStorage(event: StorageEvent) {
      if (event.key === BAG_STORAGE_KEY) {
        setBagRecords(sanitizeBagRecords(readStoredJson(BAG_STORAGE_KEY), products));
      }
      if (event.key === WISHLIST_STORAGE_KEY) {
        setWishlistIds(sanitizeWishlistIds(readStoredJson(WISHLIST_STORAGE_KEY), products));
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [products]);

  const persistBag = useCallback((next: BagItemRecord[]) => {
    setBagRecords(next);
    writeStoredJson(BAG_STORAGE_KEY, next);
  }, []);

  const persistWishlist = useCallback((next: string[]) => {
    setWishlistIds(next);
    writeStoredJson(WISHLIST_STORAGE_KEY, next);
  }, []);

  const addToBag = useCallback(
    (productId: string, finishColor?: string, quantity = 1) => {
      const product = lookup.get(productId);
      if (!product) {
        return { ok: false, reason: "Product could not be found." };
      }
      if (product.availability === "Sold Out") {
        return {
          ok: false,
          reason: "This piece is currently sold out and cannot be added.",
        };
      }
      if (product.availability === "On Request") {
        return {
          ok: false,
          reason:
            "This piece is crafted on request and is not available for direct bag checkout.",
        };
      }

      const resolvedColor =
        finishColor &&
        product.colorOptions.some((option) => option.name === finishColor)
          ? finishColor
          : product.color;
      const safeQty = clampQuantity(quantity);

      setBagRecords((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.finishColor === resolvedColor,
        );

        const next = [...prev];
        if (existingIndex >= 0) {
          const existing = next[existingIndex];
          next[existingIndex] = {
            ...existing,
            quantity: clampQuantity(existing.quantity + safeQty),
          };
        } else {
          next.push({
            productId: product.id,
            finishColor: resolvedColor,
            quantity: safeQty,
          });
        }

        writeStoredJson(BAG_STORAGE_KEY, next);
        return next;
      });

      return { ok: true };
    },
    [lookup],
  );

  const updateBagQuantity = useCallback(
    (productId: string, finishColor: string, quantity: number) => {
      setBagRecords((prev) => {
        const next =
          quantity < 1
            ? prev.filter(
                (item) =>
                  !(
                    item.productId === productId &&
                    item.finishColor === finishColor
                  ),
              )
            : prev.map((item) =>
                item.productId === productId &&
                item.finishColor === finishColor
                  ? { ...item, quantity: clampQuantity(quantity) }
                  : item,
              );

        writeStoredJson(BAG_STORAGE_KEY, next);
        return next;
      });
    },
    [],
  );

  const removeFromBag = useCallback(
    (productId: string, finishColor: string) => {
      setBagRecords((prev) => {
        const next = prev.filter(
          (item) =>
            !(
              item.productId === productId && item.finishColor === finishColor
            ),
        );
        writeStoredJson(BAG_STORAGE_KEY, next);
        return next;
      });
    },
    [],
  );

  const clearBag = useCallback(() => {
    persistBag([]);
  }, [persistBag]);

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const toggleWishlist = useCallback((productId: string) => {
    const product = lookup.get(productId);
    if (!product) return false;

    let added = false;
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      added = !exists;
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      writeStoredJson(WISHLIST_STORAGE_KEY, next);
      return next;
    });
    return added;
  }, [lookup]);

  const removeFromWishlist = useCallback(
    (productId: string) => {
      persistWishlist(wishlistIds.filter((id) => id !== productId));
    },
    [persistWishlist, wishlistIds],
  );

  const bagItems = useMemo<ResolvedBagItem[]>(() => {
    const resolved: ResolvedBagItem[] = [];

    for (const record of bagRecords) {
      const product = lookup.get(record.productId);
      if (!product || product.availability !== "In Stock") continue;
      resolved.push({
        ...record,
        product,
        lineTotal: product.price * record.quantity,
      });
    }

    return resolved;
  }, [bagRecords, lookup]);

  const bagItemCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems],
  );

  const bagSubtotal = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [bagItems],
  );

  const wishlistProducts = useMemo(() => {
    return wishlistIds
      .map((id) => lookup.get(id))
      .filter((product): product is Product => Boolean(product));
  }, [wishlistIds, lookup]);

  const value = useMemo<StorefrontStoreContextValue>(
    () => ({
      isHydrated,
      bagItems,
      bagItemCount,
      bagSubtotal,
      wishlistIds,
      wishlistProducts,
      wishlistCount: wishlistProducts.length,
      addToBag,
      updateBagQuantity,
      removeFromBag,
      clearBag,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
    }),
    [
      isHydrated,
      bagItems,
      bagItemCount,
      bagSubtotal,
      wishlistIds,
      wishlistProducts,
      addToBag,
      updateBagQuantity,
      removeFromBag,
      clearBag,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
    ],
  );

  return (
    <StorefrontStoreContext.Provider value={value}>
      {children}
    </StorefrontStoreContext.Provider>
  );
}

export function useStorefrontStore(): StorefrontStoreContextValue {
  const ctx = useContext(StorefrontStoreContext);
  if (!ctx) {
    throw new Error(
      "useStorefrontStore must be used within a StorefrontStoreProvider",
    );
  }
  return ctx;
}
