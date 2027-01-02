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
        gap: "0.46em",
        lineHeight: 1,
        ...style,
      }}
    >
      <FormaMark
        style={{
          width: "1.02em",
          height: "1.02em",
          flex: "0 0 auto",
          transform: "translateY(-0.02em)",
        }}
      />
      <span>ZED</span>
    </span>
  );
}
