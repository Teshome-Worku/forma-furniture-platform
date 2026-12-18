import type { HTMLAttributes } from "react";

export function FormaWordmark(props: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...props} aria-label="Forma">
      FORMA
    </span>
  );
}
