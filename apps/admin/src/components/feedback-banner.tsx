"use client";

import { useEffect, type CSSProperties } from "react";
import styles from "./feedback-banner.module.css";

type FeedbackBannerProps = {
  type: "ok" | "err";
  text: string;
  onDismiss: () => void;
  autoDismissMs?: number;
  style?: CSSProperties;
};

export function FeedbackBanner({
  type,
  text,
  onDismiss,
  autoDismissMs,
  style,
}: FeedbackBannerProps) {
  const duration = autoDismissMs ?? (type === "ok" ? 4500 : 7000);

  useEffect(() => {
    if (duration <= 0) return;
    const timer = window.setTimeout(onDismiss, duration);
    return () => window.clearTimeout(timer);
  }, [type, text, duration, onDismiss]);

  const isError = type === "err";

  return (
    <div
      key={`${type}:${text}`}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`${styles.toast} ${isError ? styles.toastErr : styles.toastOk}`}
      style={style}
    >
      <div className={styles.inner}>
        <span
          className={`${styles.icon} ${isError ? styles.iconErr : styles.iconOk}`}
          aria-hidden="true"
        >
          {isError ? (
            <svg viewBox="0 0 16 16" fill="none">
              <path d="M8 4.2v4.6M8 11.8h.01" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" fill="none">
              <path d="m3.5 8.2 3 3 6-6.2" />
            </svg>
          )}
        </span>
        <span className={styles.text}>{text}</span>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          ×
        </button>
      </div>
      {duration > 0 ? (
        <div className={styles.progressTrack} aria-hidden="true">
          <div
            className={`${styles.progressBar} ${isError ? styles.progressErr : styles.progressOk}`}
            style={{ animationDuration: `${duration}ms` }}
          />
        </div>
      ) : null}
    </div>
  );
}
