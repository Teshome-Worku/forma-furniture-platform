export const brandColors = {
  warmIvory: "var(--forma-color-warm-ivory)",
  charcoal: "var(--forma-color-charcoal)",
  walnut: "var(--forma-color-walnut)",
  sand: "var(--forma-color-sand)",
  olive: "var(--forma-color-olive)",
  terracotta: "var(--forma-color-terracotta)",
} as const;

export const brandTypography = {
  heading: "var(--forma-font-editorial)",
  body: "var(--forma-font-ui)",
} as const;

export type BrandColor = keyof typeof brandColors;
