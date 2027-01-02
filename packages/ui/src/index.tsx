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
      {/* Architectural F / furniture joinery monogram */}
      <path
        d="M11.5 27V11.2c0-1.2.95-2.2 2.2-2.2H25"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      <path
        d="M11.5 18.2h10.2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      <circle cx="24.2" cy="24.8" r="1.9" fill="currentColor" />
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
      aria-label="Forma"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.48em",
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
      <span>FORMA</span>
    </span>
  );
}
