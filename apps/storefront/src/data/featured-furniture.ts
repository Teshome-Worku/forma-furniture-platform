export type FeaturedFurnitureItem = {
  id: string;
  slug: string;
  name: string;
  category: string;
  materialNote: string;
  href?: string;
  image: string;
  alt: string;
  /**
   * Optional demonstration price placeholder.
   * Keep null until final currency and pricing data are connected.
   */
  demoPrice?: string | null;
};

/**
 * Temporary demonstration product data for the homepage showcase.
 * Replace with catalog API/database records when backend integration begins.
 */
export const featuredFurnitureItems: FeaturedFurnitureItem[] = [
  {
    id: "demo-contemporary-sofa",
    slug: "contemporary-sofa",
    name: "Contemporary Sofa",
    category: "Sofas",
    materialNote: "Ivory bouclé · Solid walnut base",
    href: "/#three-d-experience-title",
    image: "/images/products/contemporary-sofa.jpg",
    alt: "Contemporary low-profile three-seater sofa in warm ivory bouclé upholstery with rounded arms and dark walnut plinth legs.",
    demoPrice: null,
  },
  {
    id: "demo-sculpted-lounge-chair",
    slug: "sculpted-lounge-chair",
    name: "Sculpted Lounge Chair",
    category: "Lounge Chairs",
    materialNote: "Solid walnut · Olive wool-linen",
    href: "/#three-d-experience-title",
    image: "/images/products/sculpted-lounge-chair.jpg",
    alt: "Sculpted solid walnut lounge chair with gently curved armrests and muted olive-green woven cushions.",
    demoPrice: null,
  },
  {
    id: "demo-walnut-coffee-table",
    slug: "walnut-coffee-table",
    name: "Walnut Coffee Table",
    category: "Tables",
    materialNote: "Solid American walnut · Matte oil",
    href: "/#three-d-experience-title",
    image: "/images/products/walnut-coffee-table.jpg",
    alt: "Minimalist solid American walnut coffee table with a softly rounded beveled top and four sculptural slab legs.",
    demoPrice: null,
  },
  {
    id: "demo-minimal-dining-chair",
    slug: "minimal-dining-chair",
    name: "Minimal Dining Chair",
    category: "Dining Chairs",
    materialNote: "Solid walnut · Woven paper cord",
    href: "/#three-d-experience-title",
    image: "/images/products/minimal-dining-chair.jpg",
    alt: "Minimal solid walnut dining chair with a curved steam-bent backrest, tapered legs, and a woven natural sand paper-cord seat.",
    demoPrice: null,
  },
];
