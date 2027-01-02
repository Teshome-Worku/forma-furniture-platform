import type { HTMLAttributes, SVGProps } from "react";

export function FormaMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="7.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Architectural Z joinery monogram */}
      <path
        d="M10.5 11.2h15L10.5 24.8h15"
        stroke="currentColor"
        strokeWidth="2.45"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="11.2" cy="19.2" r="1.55" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

export function FormaWordmark({
  style,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      {...props}
      aria-label="ZED Furniture"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.42em",
        lineHeight: 1,
        ...style,
      }}
    >
      <FormaMark
        style={{
          width: "1.24em",
          height: "1.24em",
          flex: "0 0 auto",
        }}
      />
      <span
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "0.14em",
        }}
      >
        <span style={{ lineHeight: 0.9 }}>ZED</span>
        <span
          style={{
            fontFamily: "var(--forma-font-ui), var(--font-manrope), sans-serif",
            fontSize: "0.28em",
            fontWeight: 600,
            letterSpacing: "0.32em",
            textTransform: "uppercase",
            opacity: 0.78,
            lineHeight: 1,
            paddingLeft: "0.08em",
          }}
        >
          Furniture
        </span>
      </span>
    </span>
  );
}
