"use client";

import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import type { Dispatch, SetStateAction } from "react";
import type {
  CatalogSortOption,
  PriceRangeKey,
  Product,
  ProductAvailability,
  ProductCategory,
} from "@/types/catalog";
import { ProductCard, type ProductCardView } from "./product-card";
import styles from "./catalog-browser.module.css";

const VIEW_STORAGE_KEY = "forma.catalog.view.v1";
const VIEW_CHANGE_EVENT = "forma:catalog-view-change";

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.2 13.2 3.8 3.8" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 5h14M6 10h8M8.5 15h3" />
    </svg>
  );
}

function GridViewIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="5.5" height="5.5" rx="0.8" />
      <rect x="11.5" y="3" width="5.5" height="5.5" rx="0.8" />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="0.8" />
      <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="0.8" />
    </svg>
  );
}

function ListViewIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="3.5" height="3.5" rx="0.5" />
      <path d="M9 5.75h8" />
      <rect x="3" y="12.5" width="3.5" height="3.5" rx="0.5" />
      <path d="M9 14.25h8" />
    </svg>
  );
}

function subscribeToCatalogView(onStoreChange: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === null || event.key === VIEW_STORAGE_KEY) {
      onStoreChange();
    }
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(VIEW_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(VIEW_CHANGE_EVENT, onStoreChange);
  };
}

function getCatalogViewSnapshot(): ProductCardView {
  try {
    return window.localStorage.getItem(VIEW_STORAGE_KEY) === "list"
      ? "list"
      : "grid";
  } catch {
    return "grid";
  }
}

function getCatalogViewServerSnapshot(): ProductCardView {
  return "grid";
}

function saveCatalogViewMode(mode: ProductCardView) {
  try {
    window.localStorage.setItem(VIEW_STORAGE_KEY, mode);
    window.dispatchEvent(new Event(VIEW_CHANGE_EVENT));
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}

type CatalogBrowserProps = {
  products: Product[];
  categories?: ProductCategory[];
  contextLabel?: string;
  initialSearchQuery?: string;
};

const PRICE_RANGES: { key: PriceRangeKey; label: string; min: number; max: number }[] = [
  { key: "all", label: "All prices", min: 0, max: Number.POSITIVE_INFINITY },
  { key: "under-35000", label: "Under 35,000 ETB", min: 0, max: 34999 },
  { key: "35000-80000", label: "35,000 – 80,000 ETB", min: 35000, max: 80000 },
  { key: "80000-140000", label: "80,000 – 140,000 ETB", min: 80001, max: 140000 },
  { key: "over-140000", label: "Over 140,000 ETB", min: 140001, max: Number.POSITIVE_INFINITY },
];

const AVAILABILITY_OPTIONS: ProductAvailability[] = [
  "In Stock",
  "On Request",
  "Sold Out",
];

const SORT_OPTIONS: { value: CatalogSortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A–Z" },
];

const PAGE_SIZE = 12;

function toggleValue<T extends string>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function matchesPriceRange(price: number, key: PriceRangeKey): boolean {
  const range = PRICE_RANGES.find((item) => item.key === key);
  if (!range || range.key === "all") return true;
  return price >= range.min && price <= range.max;
}

export function CatalogBrowser({
  products,
  categories,
  contextLabel = "furniture",
  initialSearchQuery = "",
}: CatalogBrowserProps) {
  const searchInputId = useId();
  const sortSelectId = useId();

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [sortBy, setSortBy] = useState<CatalogSortOption>("featured");
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState<ProductAvailability[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRangeKey>("all");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const viewMode = useSyncExternalStore(
    subscribeToCatalogView,
    getCatalogViewSnapshot,
    getCatalogViewServerSnapshot,
  );

  const availableCategories = useMemo(() => {
    const map = new Map<ProductCategory, number>();
    for (const product of products) {
      map.set(product.category, (map.get(product.category) ?? 0) + 1);
    }
    const ordered = categories
      ?.filter((category) => map.has(category))
      .map((category) => [category, map.get(category)!] as [ProductCategory, number]);
    return ordered ?? Array.from(map.entries());
  }, [products, categories]);

  const availableMaterials = useMemo(() => {
    const map = new Map<string, number>();
    for (const product of products) {
      map.set(product.material, (map.get(product.material) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [products]);

  const availableColors = useMemo(() => {
    const map = new Map<string, number>();
    for (const product of products) {
      const finishes = new Set(
        [
          product.finish,
          product.color,
          ...product.colorOptions.map((option) => option.name),
        ].filter(Boolean),
      );
      for (const finish of finishes) {
        map.set(finish, (map.get(finish) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [products]);

  const availabilityCounts = useMemo(() => {
    const map = new Map<ProductAvailability, number>();
    for (const status of AVAILABILITY_OPTIONS) {
      map.set(status, 0);
    }
    for (const product of products) {
      map.set(product.availability, (map.get(product.availability) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }

      if (
        selectedAvailability.length > 0 &&
        !selectedAvailability.includes(product.availability)
      ) {
        return false;
      }

      if (!matchesPriceRange(product.price, priceRange)) {
        return false;
      }

      if (
        selectedMaterials.length > 0 &&
        !selectedMaterials.includes(product.material)
      ) {
        return false;
      }

      if (
        selectedColors.length > 0 &&
        !selectedColors.some((finish) =>
          [
            product.finish,
            product.color,
            ...product.colorOptions.map((option) => option.name),
          ].includes(finish),
        )
      ) {
        return false;
      }

      if (query) {
        const haystack = [
          product.name,
          product.category,
          product.material,
          product.color,
          product.finish,
          ...product.colorOptions.map((option) => option.name),
          product.shortDescription,
          product.sku,
          product.dimensions,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return b.releasedOrder - a.releasedOrder;
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "featured":
        default: {
          if (a.featured !== b.featured) {
            return a.featured ? -1 : 1;
          }
          return a.releasedOrder - b.releasedOrder;
        }
      }
    });

    return sorted;
  }, [
    products,
    searchQuery,
    sortBy,
    selectedCategories,
    selectedAvailability,
    priceRange,
    selectedMaterials,
    selectedColors,
  ]);

  function updateFilter<T>(
    setter: Dispatch<SetStateAction<T>>,
    nextValue: SetStateAction<T>,
  ) {
    setter(nextValue);
    setCurrentPage(1);
  }

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const visiblePage = Math.min(currentPage, pageCount);
  const rangeStart = filteredProducts.length ? (visiblePage - 1) * PAGE_SIZE + 1 : 0;
  const rangeEnd = Math.min(visiblePage * PAGE_SIZE, filteredProducts.length);
  const pageProducts = filteredProducts.slice(rangeStart - 1, rangeEnd);

  const priceCounts = useMemo(() => {
    const counts = new Map<PriceRangeKey, number>();
    for (const range of PRICE_RANGES) {
      counts.set(
        range.key,
        range.key === "all"
          ? products.length
          : products.filter((product) => matchesPriceRange(product.price, range.key)).length,
      );
    }
    return counts;
  }, [products]);

  const activeFilterCount =
    selectedCategories.length +
    selectedAvailability.length +
    selectedMaterials.length +
    selectedColors.length +
    (priceRange !== "all" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  function clearAllFilters() {
    setSearchQuery("");
    setSortBy("featured");
    setSelectedCategories([]);
    setSelectedAvailability([]);
    setSelectedMaterials([]);
    setSelectedColors([]);
    setPriceRange("all");
    setCurrentPage(1);
  }

  useEffect(() => {
    if (!mobileFiltersOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileFiltersOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileFiltersOpen]);

  const filterPanels = (
    <div className={styles.filterGroups}>
      {availableCategories.length > 1 ? (
        <details className={styles.filterGroup} open>
          <summary className={styles.filterSummary}>Category</summary>
          <ul className={styles.filterList}>
            {availableCategories.map(([category, count]) => {
              const checked = selectedCategories.includes(category);
              return (
                <li key={category}>
                  <label className={styles.filterOption}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        updateFilter(setSelectedCategories, (prev) =>
                          toggleValue(prev, category),
                        )
                      }
                    />
                    <span className={styles.optionLabel}>{category}</span>
                    <span className={styles.optionCount}>{count}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}

      <details className={styles.filterGroup} open>
        <summary className={styles.filterSummary}>Availability</summary>
        <ul className={styles.filterList}>
          {AVAILABILITY_OPTIONS.map((status) => {
            const count = availabilityCounts.get(status) ?? 0;
            if (count === 0) return null;
            const checked = selectedAvailability.includes(status);
            return (
              <li key={status}>
                <label className={styles.filterOption}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      updateFilter(setSelectedAvailability, (prev) =>
                        toggleValue(prev, status),
                      )
                    }
                  />
                  <span className={styles.optionLabel}>{status}</span>
                  <span className={styles.optionCount}>{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </details>

      <details className={styles.filterGroup} open>
        <summary className={styles.filterSummary}>Price range</summary>
        <ul className={styles.filterList}>
          {PRICE_RANGES.map((range) => (
            <li key={range.key}>
              <label className={styles.filterOption}>
                <input
                  type="radio"
                  name={`price-range-${contextLabel}`}
                  checked={priceRange === range.key}
                  onChange={() => updateFilter(setPriceRange, range.key)}
                />
                <span className={styles.optionLabel}>{range.label}</span>
                <span className={styles.optionCount}>{priceCounts.get(range.key) ?? 0}</span>
              </label>
            </li>
          ))}
        </ul>
      </details>

      {availableMaterials.length > 1 ? (
        <details className={styles.filterGroup}>
          <summary className={styles.filterSummary}>Material</summary>
          <ul className={styles.filterList}>
            {availableMaterials.map(([material, count]) => {
              const checked = selectedMaterials.includes(material);
              return (
                <li key={material}>
                  <label className={styles.filterOption}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        updateFilter(setSelectedMaterials, (prev) =>
                          toggleValue(prev, material),
                        )
                      }
                    />
                    <span className={styles.optionLabel}>{material}</span>
                    <span className={styles.optionCount}>{count}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}

      {availableColors.length > 1 ? (
        <details className={styles.filterGroup}>
          <summary className={styles.filterSummary}>Finish &amp; color</summary>
          <ul className={styles.filterList}>
            {availableColors.map(([color, count]) => {
              const checked = selectedColors.includes(color);
              return (
                <li key={color}>
                  <label className={styles.filterOption}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        updateFilter(setSelectedColors, (prev) => toggleValue(prev, color))
                      }
                    />
                    <span className={styles.optionLabel}>{color}</span>
                    <span className={styles.optionCount}>{count}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}
    </div>
  );

  return (
    <div className={styles.browser}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <button
            type="button"
            className={`${styles.desktopFilterToggle} ${
              sidebarOpen ? styles.filterToggleActive : ""
            }`}
            onClick={() => setSidebarOpen((open) => !open)}
            aria-expanded={sidebarOpen}
          >
            <FilterIcon />
            <span>
              {sidebarOpen ? "Hide filters" : "Filters"}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>

          <button
            type="button"
            className={styles.mobileFilterButton}
            onClick={() => setMobileFiltersOpen(true)}
            aria-expanded={mobileFiltersOpen}
          >
            <FilterIcon />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>

          <p className={styles.resultCount} aria-live="polite">
            {filteredProducts.length
              ? `Showing ${rangeStart}–${rangeEnd} of ${filteredProducts.length} pieces`
              : `No pieces found · ${products.length} total`}
          </p>
        </div>

        <div className={styles.toolbarControls}>
          <div className={styles.searchField}>
            <span className={styles.searchIcon} aria-hidden="true">
              <SearchIcon />
            </span>
            <label className={styles.visuallyHidden} htmlFor={searchInputId}>
              Search {contextLabel}
            </label>
            <input
              id={searchInputId}
              className={styles.searchInput}
              type="search"
              placeholder="Search furniture, material, SKU..."
              value={searchQuery}
              onChange={(event) => updateFilter(setSearchQuery, event.target.value)}
            />
            {searchQuery ? (
              <button
                type="button"
                className={styles.clearSearchButton}
                onClick={() => updateFilter<string>(setSearchQuery, "")}
                aria-label="Clear search"
              >
                ×
              </button>
            ) : null}
          </div>

          <div className={styles.sortField}>
            <label className={styles.sortLabel} htmlFor={sortSelectId}>
              Sort:
            </label>
            <select
              id={sortSelectId}
              className={styles.sortSelect}
              value={sortBy}
              onChange={(event) =>
                updateFilter(setSortBy, event.target.value as CatalogSortOption)
              }
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div
            className={styles.viewToggle}
            role="group"
            aria-label="Product layout view"
          >
            <button
              type="button"
              className={`${styles.viewButton} ${
                viewMode === "grid" ? styles.viewButtonActive : ""
              }`}
              onClick={() => saveCatalogViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              title="Grid view"
            >
              <GridViewIcon />
            </button>
            <button
              type="button"
              className={`${styles.viewButton} ${
                viewMode === "list" ? styles.viewButtonActive : ""
              }`}
              onClick={() => saveCatalogViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              title="List view"
            >
              <ListViewIcon />
            </button>
          </div>
        </div>
      </div>

      {activeFilterCount > 0 ? (
        <div className={styles.activeFilters} aria-label="Active filters">
          {searchQuery.trim() ? (
            <button
              type="button"
              className={styles.filterChip}
              onClick={() => updateFilter<string>(setSearchQuery, "")}
            >
              Search: &ldquo;{searchQuery.trim()}&rdquo; ×
            </button>
          ) : null}

          {selectedCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={styles.filterChip}
              onClick={() =>
                updateFilter(setSelectedCategories, (prev) => toggleValue(prev, category))
              }
            >
              {category} ×
            </button>
          ))}

          {selectedAvailability.map((status) => (
            <button
              key={status}
              type="button"
              className={styles.filterChip}
              onClick={() =>
                updateFilter(setSelectedAvailability, (prev) => toggleValue(prev, status))
              }
            >
              {status} ×
            </button>
          ))}

          {priceRange !== "all" ? (
            <button
              type="button"
              className={styles.filterChip}
              onClick={() => updateFilter<PriceRangeKey>(setPriceRange, "all")}
            >
              {PRICE_RANGES.find((r) => r.key === priceRange)?.label} ×
            </button>
          ) : null}

          {selectedMaterials.map((material) => (
            <button
              key={material}
              type="button"
              className={styles.filterChip}
              onClick={() =>
                updateFilter(setSelectedMaterials, (prev) => toggleValue(prev, material))
              }
            >
              {material} ×
            </button>
          ))}

          {selectedColors.map((color) => (
            <button
              key={color}
              type="button"
              className={styles.filterChip}
              onClick={() =>
                updateFilter(setSelectedColors, (prev) => toggleValue(prev, color))
              }
            >
              {color} ×
            </button>
          ))}

          <button
            type="button"
            className={styles.clearAllButton}
            onClick={clearAllFilters}
          >
            Clear all
          </button>
        </div>
      ) : null}

      <div
        className={`${styles.layout} ${
          sidebarOpen ? styles.layoutWithSidebar : styles.layoutFullWidth
        }`}
      >
        {sidebarOpen ? (
          <aside className={styles.sidebar} aria-label="Filter catalog">
            <div className={styles.sidebarHeader}>
              <h2 className={styles.sidebarTitle}>Filters</h2>
              <div className={styles.sidebarHeaderActions}>
                {activeFilterCount > 0 ? (
                  <button
                    type="button"
                    className={styles.clearAllButton}
                    onClick={clearAllFilters}
                  >
                    Clear
                  </button>
                ) : null}
                <button
                  type="button"
                  className={styles.sidebarCollapseButton}
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close filter sidebar"
                >
                  ×
                </button>
              </div>
            </div>
            {filterPanels}
          </aside>
        ) : null}

        <div className={styles.resultsArea}>
          {filteredProducts.length > 0 ? (
            <div
              className={
                viewMode === "list"
                  ? styles.list
                  : sidebarOpen
                    ? styles.gridThree
                    : styles.gridFour
              }
            >
              {pageProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  view={viewMode}
                  sizes={
                    viewMode === "list"
                      ? "(max-width: 640px) 128px, 210px"
                      : sidebarOpen
                        ? "(max-width: 1023px) 46vw, 24vw"
                        : "(max-width: 1023px) 46vw, 21vw"
                  }
                />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <h2 className={styles.emptyHeading}>
                No pieces match your current selection.
              </h2>
              <p className={styles.emptyText}>
                Adjust or clear your active filters to explore the full range of
                FORMA furniture and objects.
              </p>
              <button
                type="button"
                className={styles.emptyAction}
                onClick={clearAllFilters}
              >
                Clear all filters
              </button>
            </div>
          )}

          {filteredProducts.length > 0 && pageCount > 1 ? (
            <nav className={styles.pagination} aria-label="Product pages">
              <button
                type="button"
                className={styles.pageButton}
                disabled={visiblePage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </button>
              <div className={styles.pageNumbers}>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                  <button
                    type="button"
                    key={page}
                    className={`${styles.pageNumber} ${visiblePage === page ? styles.currentPage : ""}`}
                    aria-current={visiblePage === page ? "page" : undefined}
                    aria-label={`Page ${page}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={styles.pageButton}
                disabled={visiblePage === pageCount}
                onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
              >
                Next
              </button>
            </nav>
          ) : null}
        </div>
      </div>

      {mobileFiltersOpen ? (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setMobileFiltersOpen(false)}
          role="presentation"
        >
          <div
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Filter catalog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <h2 className={styles.sidebarTitle}>Filters</h2>
              <button
                type="button"
                className={styles.drawerClose}
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                Close ×
              </button>
            </div>

            <div className={styles.drawerBody}>{filterPanels}</div>

            <div className={styles.drawerFooter}>
              <button
                type="button"
                className={styles.clearAllButton}
                onClick={clearAllFilters}
              >
                Clear all
              </button>
              <button
                type="button"
                className={styles.applyButton}
                onClick={() => setMobileFiltersOpen(false)}
              >
                View {filteredProducts.length} pieces
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
