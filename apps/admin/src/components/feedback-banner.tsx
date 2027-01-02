"use client";

import { useEffect, type CSSProperties } from "react";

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
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.75rem",
        marginBottom: "1rem",
        padding: "0.78rem 1rem",
        borderLeft: `3px solid ${isError ? "#b87558" : "#2b4233"}`,
        borderRadius: "0 0.55rem 0.55rem 0",
        background: isError ? "rgb(184 117 88 / 12%)" : "#e9f0eb",
        color: isError ? "#7d361f" : "#23372a",
        fontFamily: "var(--forma-font-ui)",
        fontSize: "0.85rem",
        fontWeight: 500,
        lineHeight: 1.45,
        ...style,
      }}
    >
      <span style={{ minWidth: 0, flex: "1 1 auto" }}>{text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        style={{
          flex: "0 0 auto",
          display: "grid",
          width: "1.6rem",
          height: "1.6rem",
          placeItems: "center",
          border: 0,
          borderRadius: "0.35rem",
          background: "transparent",
          color: "inherit",
          opacity: 0.72,
          fontSize: "1.1rem",
          lineHeight: 1,
          cursor: "pointer",
        }}
      >
        ×
      </button>
    </div>
  );
}
