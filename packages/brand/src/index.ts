export const brandColors = {
  warmIvory: "#F5F2EC",
  charcoal: "#292723",
  walnut: "#765B46",
  sand: "#DCD3C5",
  olive: "#85866B",
  terracotta: "#B87558",
} as const;

export const brandTypography = {
  heading: "Cormorant Garamond",
  body: "Manrope",
} as const;

export type BrandColor = keyof typeof brandColors;
