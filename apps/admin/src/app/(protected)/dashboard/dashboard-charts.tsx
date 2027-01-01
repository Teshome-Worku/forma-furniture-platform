"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  AvailabilitySegment,
  CategoryBreakdownItem,
  PriceBucket,
} from "@/lib/catalog-admin";
import { formatEtb } from "@/lib/catalog-types";
import styles from "./dashboard.module.css";

interface CategoryBarChartProps {
  data: CategoryBreakdownItem[];
}

export function CategoryBarChart({ data }: CategoryBarChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const maxCount = Math.max(1, ...data.map((item) => item.count));
  const totalCount = data.reduce((sum, item) => sum + item.count, 0);
  const activeItem = data.find((item) => item.id === hoveredId) ?? null;

  return (
    <article className={styles.chartCard} aria-labelledby="category-chart-title">
      <div className={styles.chartHeader}>
        <div>
          <h2 className={styles.chartTitle} id="category-chart-title">
            Products by category
          </h2>
          <p className={styles.chartSubtitle}>
            Catalog distribution across {data.length} furniture categories
          </p>
        </div>
        <Link className={styles.chartLink} href="/categories">
          Manage
        </Link>
      </div>

      {data.length === 0 ? (
        <p className={styles.chartEmpty}>No category data available yet.</p>
      ) : (
        <>
          <div className={styles.barList} role="list">
            {data.map((item) => {
              const widthPct = item.count > 0 ? Math.max(6, (item.count / maxCount) * 100) : 0;
              return (
                <div
                  key={item.id}
                  className={styles.barRow}
                  role="listitem"
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <span className={styles.barLabel} title={item.name}>
                    {item.name}
                  </span>
                  <div className={styles.barTrack} aria-hidden="true">
                    <div
                      className={styles.barFill}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <span className={styles.barValue}>
                    {item.count} {item.count === 1 ? "pc" : "pcs"}
                  </span>
                </div>
              );
            })}
          </div>
          <p className={styles.barHoverNote}>
            {activeItem
              ? `${activeItem.name}: ${activeItem.count} ${activeItem.count === 1 ? "piece" : "pieces"} (${totalCount > 0 ? Math.round((activeItem.count / totalCount) * 100) : 0}% of catalog) · Combined value ${formatEtb(activeItem.totalValueEtb)}`
              : "Hover a category row to inspect its share and combined catalog value."}
          </p>
        </>
      )}
    </article>
  );
}

interface AvailabilityDonutChartProps {
  segments: AvailabilitySegment[];
  totalProducts: number;
}

export function AvailabilityDonutChart({
  segments,
  totalProducts,
}: AvailabilityDonutChartProps) {
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const builtSegments = segments.reduce<
    Array<AvailabilitySegment & { dash: number; offset: number; pct: number }>
  >((acc, seg) => {
    const prevUsed = acc.reduce((sum, item) => sum + item.dash, 0);
    const ratio = totalProducts > 0 ? seg.count / totalProducts : 0;
    const dash = ratio * circumference;
    acc.push({
      ...seg,
      dash,
      offset: -prevUsed,
      pct: Math.round(ratio * 100),
    });
    return acc;
  }, []);

  const focused = builtSegments.find((s) => s.label === activeLabel) ?? null;

  return (
    <article className={styles.chartCard} aria-labelledby="availability-chart-title">
      <div className={styles.chartHeader}>
        <div>
          <h2 className={styles.chartTitle} id="availability-chart-title">
            Availability breakdown
          </h2>
          <p className={styles.chartSubtitle}>Stock status across the catalog</p>
        </div>
        <Link className={styles.chartLink} href="/products">
          View all
        </Link>
      </div>

      {totalProducts === 0 ? (
        <p className={styles.chartEmpty}>No products in catalog yet.</p>
      ) : (
        <div className={styles.donutLayout}>
          <div className={styles.donutWrap}>
            <svg
              className={styles.donutSvg}
              viewBox="0 0 160 160"
              role="img"
              aria-label="Product availability donut chart"
            >
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#ebe4d9"
                strokeWidth="20"
              />
              {builtSegments.map((seg) =>
                seg.count > 0 ? (
                  <circle
                    key={seg.label}
                    className={styles.donutSegment}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={activeLabel === seg.label ? "24" : "20"}
                    strokeDasharray={`${seg.dash} ${circumference}`}
                    strokeDashoffset={seg.offset}
                    opacity={activeLabel && activeLabel !== seg.label ? 0.4 : 1}
                    onMouseEnter={() => setActiveLabel(seg.label)}
                    onMouseLeave={() => setActiveLabel(null)}
                  />
                ) : null,
              )}
            </svg>
            <div className={styles.donutCenter}>
              <p className={styles.donutCenterValue}>
                {focused ? focused.count : totalProducts}
              </p>
              <p className={styles.donutCenterLabel}>
                {focused ? `${focused.pct}% ${focused.label}` : "Total pieces"}
              </p>
            </div>
          </div>

          <div className={styles.legendList}>
            {builtSegments.map((seg) => (
              <button
                key={seg.label}
                type="button"
                className={`${styles.legendItem} ${activeLabel === seg.label ? styles.legendItemActive : ""}`}
                onMouseEnter={() => setActiveLabel(seg.label)}
                onMouseLeave={() => setActiveLabel(null)}
                onFocus={() => setActiveLabel(seg.label)}
                onBlur={() => setActiveLabel(null)}
              >
                <span className={styles.legendLeft}>
                  <span
                    className={styles.legendDot}
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className={styles.legendName}>{seg.label}</span>
                </span>
                <span className={styles.legendMeta}>
                  {seg.count} · {seg.pct}%
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

interface PriceDistributionChartProps {
  buckets: PriceBucket[];
  averagePriceEtb: number;
}

export function PriceDistributionChart({
  buckets,
  averagePriceEtb,
}: PriceDistributionChartProps) {
  const maxCount = Math.max(1, ...buckets.map((b) => b.count));

  return (
    <article className={styles.chartCard} aria-labelledby="price-chart-title">
      <div className={styles.chartHeader}>
        <div>
          <h2 className={styles.chartTitle} id="price-chart-title">
            Price tier distribution
          </h2>
          <p className={styles.chartSubtitle}>
            Average piece price: {formatEtb(averagePriceEtb)}
          </p>
        </div>
      </div>

      <div className={styles.columnChart} role="list" aria-label="Products by ETB price bracket">
        {buckets.map((bucket) => {
          const heightPct =
            bucket.count > 0 ? Math.max(10, Math.round((bucket.count / maxCount) * 100)) : 4;
          return (
            <div key={bucket.label} className={styles.columnSlot} role="listitem">
              <span className={styles.columnCount}>{bucket.count}</span>
              <div
                className={styles.columnBar}
                style={{
                  height: `${heightPct}%`,
                  opacity: bucket.count === 0 ? 0.22 : 1,
                }}
                title={`${bucket.label} ETB: ${bucket.count} pieces`}
              />
            </div>
          );
        })}
      </div>
      <div className={styles.columnLabels} aria-hidden="true">
        {buckets.map((bucket) => (
          <span key={bucket.label} className={styles.columnLabel}>
            {bucket.label}
          </span>
        ))}
      </div>
      <p className={styles.barHoverNote}>
        ETB price brackets across published and hidden products.
      </p>
    </article>
  );
}
