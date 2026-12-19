import type { Collection, CollectionSlug } from "@/types/catalog";

export const collections: Collection[] = [
  {
    slug: "living-room",
    name: "Living Room",
    subtitle: "Sofas, tables & calm lounging",
    description:
      "Architectural seating, solid timber tables, and quiet storage composed for unhurried gathering.",
    editorialIntro:
      "Designed around warm daylight, honest proportions, and tactile surfaces, our Living Room collection brings together low-slung seating, grounded coffee tables, and architectural storage.",
    image: "/images/collections/living-room.jpg",
    imageAlt:
      "Sunlit contemporary living room with a low ivory bouclé sofa, solid walnut coffee table, olive lounge chair, and tall black steel-framed windows.",
    orientation: "landscape",
  },
  {
    slug: "sofas-seating",
    name: "Sofas & Seating",
    subtitle: "Sculptural forms in linen & walnut",
    description:
      "Deep modular sofas, walnut-framed lounge chairs, and everyday dining seating shaped for lasting comfort.",
    editorialIntro:
      "Each seat in the FORMA collection balances tailored upholstery with visible timber joinery—pairing woven wool, linen, and bouclé with solid walnut and European oak frames.",
    image: "/images/collections/seating.jpg",
    imageAlt:
      "Curved ivory modular sofa paired with a walnut-framed lounge chair with muted terracotta cushions and a solid oak side table against a warm plaster wall.",
    orientation: "portrait",
  },
  {
    slug: "dining",
    name: "Dining",
    subtitle: "Solid timber tables & woven seating",
    description:
      "Generous dining tables, steam-bent chairs, and quiet vessels built for daily rituals and long evenings.",
    editorialIntro:
      "Crafted from solid American walnut, European oak, and honed travertine, our Dining collection celebrates the grain, tactility, and quiet permanence of gathering around a table.",
    image: "/images/collections/dining.jpg",
    imageAlt:
      "Minimalist solid walnut dining table surrounded by six sculpted chairs with woven paper-cord seats under a soft linen pendant light.",
    orientation: "portrait",
  },
  {
    slug: "bedroom",
    name: "Bedroom",
    subtitle: "Quiet platforms & natural textiles",
    description:
      "Low-profile walnut platform beds, calm bedside tables, and soft accent seating for restorative spaces.",
    editorialIntro:
      "Stripped of visual noise, the Bedroom collection pairs warm timber platforms with understated bedside storage and natural finishes meant to soften morning and evening light.",
    image: "/images/collections/bedroom.jpg",
    imageAlt:
      "Serene contemporary bedroom centered on a low solid walnut platform bed with layered sand and ivory linen bedding, olive pillows, and matching timber nightstands.",
    orientation: "landscape",
  },
];

export function getAllCollections(): Collection[] {
  return collections;
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return collections.find((collection) => collection.slug === slug);
}

export function isCollectionSlug(slug: string): slug is CollectionSlug {
  return collections.some((collection) => collection.slug === slug);
}
