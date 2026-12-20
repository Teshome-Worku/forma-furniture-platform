import { getProduct3DConfig } from "@/data/product-3d-models";
import type { CollectionSlug, Product, Product3DConfig } from "@/types/catalog";

export type ProductWith3D = Product & {
  model3D: Product3DConfig;
  has3DModel: true;
};

/**
 * Demonstration catalog currency and formatter.
 * Values are placeholder demonstration figures in ETB until live Supabase inventory and pricing are connected.
 */
export const CATALOG_CURRENCY = "ETB";

export function formatCatalogPrice(amount: number): string {
  return `${new Intl.NumberFormat("en-US").format(amount)} ${CATALOG_CURRENCY}`;
}

type RawCatalogProduct = Omit<Product, "model3D" | "has3DModel">;

const rawCatalogProducts: RawCatalogProduct[] = [
  {
    id: "prod-contemporary-sofa",
    slug: "contemporary-sofa",
    name: "Contemporary Sofa",
    shortDescription:
      "Low-profile three-seater sofa in warm ivory bouclé with rounded arms and a recessed walnut plinth.",
    fullDescription:
      "Anchored by a solid American walnut plinth base, the Contemporary Sofa balances generous seat depth with crisp architectural proportions. Upholstered in tactile ivory bouclé, its softly rounded arms and three tailored seat cushions offer supportive comfort for everyday living.",
    category: "Sofas",
    collectionSlugs: ["living-room", "sofas-seating"],
    price: 148500,
    availability: "In Stock",
    image: "/images/products/contemporary-sofa.jpg",
    imageAlt:
      "Contemporary low-profile three-seater sofa in warm ivory bouclé upholstery with rounded arms and dark walnut plinth legs.",
    images: [
      {
        src: "/images/products/contemporary-sofa.jpg",
        alt: "Contemporary Sofa front three-quarter studio view in warm ivory bouclé.",
      },
      {
        src: "/images/collections/living-room.jpg",
        alt: "Contemporary Sofa styled in a sunlit living room with walnut coffee table.",
      },
    ],
    material: "Bouclé & Walnut",
    finish: "Matte oiled walnut base · Heavyweight ivory bouclé",
    color: "Warm Ivory",
    colorOptions: [
      { name: "Warm Ivory", swatchHex: "#F5F2EC" },
      { name: "Sand", swatchHex: "#DCD3C5" },
      { name: "Charcoal", swatchHex: "#292723" },
    ],
    dimensions: "W 232 × D 96 × H 76 cm · Seat H 42 cm",
    sku: "FRM-SF-001",
    featured: true,
    newArrival: false,
    releasedOrder: 1,
  },
  {
    id: "prod-atelier-curved-sofa",
    slug: "atelier-curved-modular-sofa",
    name: "Atelier Curved Modular Sofa",
    shortDescription:
      "Sculpted organic-curved three-seater modular sofa in oatmeal linen bouclé over a recessed charcoal base.",
    fullDescription:
      "Shaped with a gentle sweeping curve to invite conversation, the Atelier Curved Modular Sofa softens architectural rooms without sacrificing structural clarity. Built in three interlocking sections with kiln-dried hardwood framing and dense natural-latex cushioning.",
    category: "Sofas",
    collectionSlugs: ["living-room", "sofas-seating"],
    price: 174000,
    availability: "On Request",
    image: "/images/products/atelier-curved-sofa.jpg",
    imageAlt:
      "Atelier curved three-seater modular sofa in warm sand-oatmeal bouclé with a recessed matte charcoal plinth.",
    images: [
      {
        src: "/images/products/atelier-curved-sofa.jpg",
        alt: "Atelier Curved Modular Sofa three-quarter studio view.",
      },
      {
        src: "/images/collections/seating.jpg",
        alt: "Atelier Curved Modular Sofa paired with a walnut lounge chair.",
      },
    ],
    material: "Linen & Charcoal Plinth",
    finish: "Textured oatmeal bouclé · Matte stained ash plinth",
    color: "Sand",
    colorOptions: [
      { name: "Sand", swatchHex: "#DCD3C5" },
      { name: "Warm Ivory", swatchHex: "#F5F2EC" },
    ],
    dimensions: "W 258 × D 108 × H 74 cm · Seat H 41 cm",
    sku: "FRM-SF-002",
    featured: true,
    newArrival: true,
    releasedOrder: 18,
  },
  {
    id: "prod-sculpted-lounge-chair",
    slug: "sculpted-lounge-chair",
    name: "Sculpted Lounge Chair",
    shortDescription:
      "Solid walnut timber lounge frame with gently flared armrests and muted olive wool-linen cushions.",
    fullDescription:
      "Crafted with hand-shaped finger joints and gracefully tapered legs, the Sculpted Lounge Chair pairs solid American walnut with breathable olive wool-linen upholstery. Designed to look considered from every angle, including the slatted rear profile.",
    category: "Lounge Chairs",
    collectionSlugs: ["living-room", "sofas-seating"],
    price: 68000,
    availability: "In Stock",
    image: "/images/products/sculpted-lounge-chair.jpg",
    imageAlt:
      "Sculpted solid walnut lounge chair with gently curved armrests and muted olive-green woven cushions.",
    images: [
      {
        src: "/images/products/sculpted-lounge-chair.jpg",
        alt: "Sculpted Lounge Chair front angle in solid walnut and olive wool-linen.",
      },
      {
        src: "/images/experience/beyond-the-image.jpg",
        alt: "Sculpted Lounge Chair rear-side timber joinery with material swatches.",
      },
    ],
    material: "Walnut & Wool-Linen",
    finish: "Hand-rubbed walnut oil · Woven wool-linen blend",
    color: "Olive",
    colorOptions: [
      { name: "Olive", swatchHex: "#85866B" },
      { name: "Terracotta", swatchHex: "#B87558" },
      { name: "Warm Ivory", swatchHex: "#F5F2EC" },
    ],
    dimensions: "W 74 × D 81 × H 77 cm · Seat H 40 cm",
    sku: "FRM-LC-003",
    featured: true,
    newArrival: false,
    releasedOrder: 2,
  },
  {
    id: "prod-verge-club-lounge-chair",
    slug: "verge-club-lounge-chair",
    name: "Verge Club Lounge Chair",
    shortDescription:
      "Architectural tubular walnut-and-steel armchair with a deep cylindrical seat in muted forest-olive leather.",
    fullDescription:
      "Combining a wraparound timber-and-bronze arm rail with a tailored cylindrical seat base, the Verge Club Lounge Chair brings quiet architectural geometry to reading corners and living spaces.",
    category: "Lounge Chairs",
    collectionSlugs: ["living-room", "sofas-seating"],
    price: 74500,
    originalPrice: 82000,
    availability: "In Stock",
    image: "/images/products/verge-lounge-chair.jpg",
    imageAlt:
      "Verge architectural lounge chair with matte olive upholstered drum seat and dark walnut wraparound frame.",
    images: [
      {
        src: "/images/products/verge-lounge-chair.jpg",
        alt: "Verge Club Lounge Chair in an architectural gallery setting.",
      },
    ],
    material: "Walnut & Matte Leather",
    finish: "Smoked walnut frame · Matte aniline leather",
    color: "Olive",
    colorOptions: [
      { name: "Olive", swatchHex: "#85866B" },
      { name: "Charcoal", swatchHex: "#292723" },
    ],
    dimensions: "W 78 × D 76 × H 73 cm · Seat H 41 cm",
    sku: "FRM-LC-004",
    featured: false,
    newArrival: true,
    releasedOrder: 15,
  },
  {
    id: "prod-nara-bentwood-chair",
    slug: "nara-bentwood-lounge-chair",
    name: "Nara Bentwood Lounge Chair",
    shortDescription:
      "Low-slung molded pale oak lounge chair celebrating clean wood grain and lightweight proportion.",
    fullDescription:
      "Pressed from layered European oak veneer over solid bentwood legs, the Nara Lounge Chair offers an effortless footprint for bedrooms, studies, and compact living areas.",
    category: "Lounge Chairs",
    collectionSlugs: ["sofas-seating", "bedroom"],
    price: 44000,
    availability: "Sold Out",
    image: "/images/products/nara-bentwood-chair.jpg",
    imageAlt:
      "Nara molded pale oak lounge chair beside a minimal solid pine storage cabinet.",
    images: [
      {
        src: "/images/products/nara-bentwood-chair.jpg",
        alt: "Nara Bentwood Lounge Chair in a sunlit minimalist interior.",
      },
    ],
    material: "Solid Oak",
    finish: "Clear matte waterborne lacquer",
    color: "Natural Oak",
    colorOptions: [{ name: "Natural Oak", swatchHex: "#C9AD88" }],
    dimensions: "W 64 × D 66 × H 69 cm · Seat H 37 cm",
    sku: "FRM-LC-005",
    featured: false,
    newArrival: false,
    releasedOrder: 5,
  },
  {
    id: "prod-minimal-dining-chair",
    slug: "minimal-dining-chair",
    name: "Minimal Dining Chair",
    shortDescription:
      "Solid walnut dining chair with a curved steam-bent backrest and hand-woven natural paper-cord seat.",
    fullDescription:
      "Balanced for long dinners, the Minimal Dining Chair pairs a contoured solid walnut backrest with a hand-woven Danish paper-cord seat that gently conforms over years of daily use.",
    category: "Dining Chairs",
    collectionSlugs: ["dining", "sofas-seating"],
    price: 26500,
    availability: "In Stock",
    image: "/images/products/minimal-dining-chair.jpg",
    imageAlt:
      "Minimal solid walnut dining chair with a curved steam-bent backrest, tapered legs, and a woven natural sand paper-cord seat.",
    images: [
      {
        src: "/images/products/minimal-dining-chair.jpg",
        alt: "Minimal Dining Chair studio profile in walnut and natural paper cord.",
      },
      {
        src: "/images/collections/dining.jpg",
        alt: "Minimal Dining Chairs arranged around a solid walnut dining table.",
      },
    ],
    material: "Walnut & Paper Cord",
    finish: "Natural walnut oil · Waxed paper cord",
    color: "Walnut",
    colorOptions: [
      { name: "Walnut", swatchHex: "#765B46" },
      { name: "Natural Oak", swatchHex: "#C9AD88" },
    ],
    dimensions: "W 51 × D 50 × H 78 cm · Seat H 45 cm",
    sku: "FRM-DC-006",
    featured: true,
    newArrival: false,
    releasedOrder: 3,
  },
  {
    id: "prod-spindle-oak-dining-chair",
    slug: "spindle-oak-dining-chair",
    name: "Spindle Oak Dining Chair",
    shortDescription:
      "Pale European oak spindle-back dining chair finished with a tailored ivory linen seat cushion.",
    fullDescription:
      "Inspired by classic Nordic joinery, the Spindle Oak Dining Chair combines turned oak spindles and a gently arched crest rail with an integrated linen seat cushion for understated everyday comfort.",
    category: "Dining Chairs",
    collectionSlugs: ["dining", "sofas-seating"],
    price: 24000,
    availability: "In Stock",
    image: "/images/products/spindle-oak-dining-chair.jpg",
    imageAlt:
      "Spindle Oak Dining Chair in pale white oak with turned backrest spindles and a warm ivory linen seat pad.",
    images: [
      {
        src: "/images/products/spindle-oak-dining-chair.jpg",
        alt: "Spindle Oak Dining Chair studio three-quarter view.",
      },
    ],
    material: "Oak & Linen",
    finish: "Soap-washed white oak · Belgian linen seat",
    color: "Natural Oak",
    colorOptions: [
      { name: "Natural Oak", swatchHex: "#C9AD88" },
      { name: "Warm Ivory", swatchHex: "#F5F2EC" },
    ],
    dimensions: "W 49 × D 51 × H 81 cm · Seat H 46 cm",
    sku: "FRM-DC-007",
    featured: false,
    newArrival: true,
    releasedOrder: 17,
  },
  {
    id: "prod-kobe-timber-dining-chair",
    slug: "kobe-timber-dining-chair",
    name: "Kobe Timber Dining Chair",
    shortDescription:
      "Sculpted solid oak dining chair featuring a wide crescent backrest and angled architectural rear legs.",
    fullDescription:
      "With its enveloping steam-bent timber crest rail and sculpted solid wood seat pan, the Kobe Timber Dining Chair offers ergonomic support without upholstery—ideal for calm dining rooms and home studies.",
    category: "Dining Chairs",
    collectionSlugs: ["dining"],
    price: 29000,
    availability: "On Request",
    image: "/images/products/kobe-dining-chair.jpg",
    imageAlt:
      "Kobe solid oak dining chair with wide crescent timber backrest against a muted olive-slate wall.",
    images: [
      {
        src: "/images/products/kobe-dining-chair.jpg",
        alt: "Kobe Timber Dining Chair detail showing angled joinery.",
      },
    ],
    material: "Solid Oak",
    finish: "Warm natural hardwax oil",
    color: "Natural Oak",
    colorOptions: [
      { name: "Natural Oak", swatchHex: "#C9AD88" },
      { name: "Walnut", swatchHex: "#765B46" },
    ],
    dimensions: "W 54 × D 51 × H 76 cm · Seat H 45 cm",
    sku: "FRM-DC-008",
    featured: false,
    newArrival: false,
    releasedOrder: 6,
  },
  {
    id: "prod-tailored-linen-dining-chair",
    slug: "tailored-linen-dining-chair",
    name: "Tailored Wool Dining Chair",
    shortDescription:
      "High-back upholstered dining chair in textured warm grey-taupe wool resting on solid oak legs.",
    fullDescription:
      "Designed for formal dining rooms and long conversations, the Tailored Wool Dining Chair pairs a contoured high backrest in tightly woven wool with an exposed oak seat apron and tapered legs.",
    category: "Dining Chairs",
    collectionSlugs: ["dining"],
    price: 31500,
    originalPrice: 36000,
    availability: "In Stock",
    image: "/images/products/tailored-dining-chair.jpg",
    imageAlt:
      "Tailored upholstered dining chair in textured heather wool with exposed solid oak apron and tapered legs.",
    images: [
      {
        src: "/images/products/tailored-dining-chair.jpg",
        alt: "Tailored Wool Dining Chair three-quarter studio view.",
      },
    ],
    material: "Oak & Wool-Linen",
    finish: "Natural oak base · Heather wool upholstery",
    color: "Charcoal",
    colorOptions: [
      { name: "Charcoal", swatchHex: "#292723" },
      { name: "Sand", swatchHex: "#DCD3C5" },
    ],
    dimensions: "W 53 × D 56 × H 86 cm · Seat H 47 cm",
    sku: "FRM-DC-009",
    featured: false,
    newArrival: false,
    releasedOrder: 8,
  },
  {
    id: "prod-monolith-walnut-dining-table",
    slug: "monolith-walnut-dining-table",
    name: "Monolith Walnut Dining Table",
    shortDescription:
      "Architectural rectangular dining table in solid American walnut with chamfered edges and twin slab pedestals.",
    fullDescription:
      "Cut from full-length solid walnut boards and finished in matte natural oil, the Monolith Dining Table comfortably seats six to eight guests. Twin curved pedestal columns anchor the beveled top with quiet architectural presence.",
    category: "Dining Tables",
    collectionSlugs: ["dining"],
    price: 162000,
    availability: "On Request",
    image: "/images/products/monolith-walnut-dining-table.jpg",
    imageAlt:
      "Monolith solid American walnut rectangular dining table with chamfered plank top and twin sculpted pedestal legs.",
    images: [
      {
        src: "/images/products/monolith-walnut-dining-table.jpg",
        alt: "Monolith Walnut Dining Table studio profile.",
      },
      {
        src: "/images/collections/dining.jpg",
        alt: "Walnut dining table styled with woven paper-cord chairs.",
      },
    ],
    material: "Solid Walnut",
    finish: "Hand-rubbed matte natural oil",
    color: "Walnut",
    colorOptions: [{ name: "Walnut", swatchHex: "#765B46" }],
    dimensions: "L 220 × W 100 × H 75 cm",
    sku: "FRM-DT-010",
    featured: true,
    newArrival: true,
    releasedOrder: 19,
  },
  {
    id: "prod-solis-travertine-dining-table",
    slug: "solis-travertine-oak-table",
    name: "Solis Travertine & Oak Table",
    shortDescription:
      "Intimate round dining table pairing a honed cream travertine top with three solid oak cylinder legs.",
    fullDescription:
      "Designed for four to five diners, the Solis Table balances cool honed Italian travertine stone against warm vertical-grain European oak columns. Each stone slab carries distinct natural mineral veining.",
    category: "Dining Tables",
    collectionSlugs: ["dining"],
    price: 145000,
    availability: "In Stock",
    image: "/images/products/round-travertine-oak-table.jpg",
    imageAlt:
      "Solis round dining table featuring a honed cream travertine circular top on a sculpted three-pillar oak base.",
    images: [
      {
        src: "/images/products/round-travertine-oak-table.jpg",
        alt: "Solis Travertine & Oak Table studio angle.",
      },
    ],
    material: "Travertine & Oak",
    finish: "Honed sealed travertine · Matte oiled oak",
    color: "Sand",
    colorOptions: [{ name: "Sand", swatchHex: "#DCD3C5" }],
    dimensions: "Ø 130 × H 75 cm",
    sku: "FRM-DT-011",
    featured: false,
    newArrival: true,
    releasedOrder: 16,
  },
  {
    id: "prod-walnut-coffee-table",
    slug: "walnut-coffee-table",
    name: "Walnut Coffee Table",
    shortDescription:
      "Sculptural solid walnut low coffee table with a softly rounded beveled top and architectural slab legs.",
    fullDescription:
      "Designed to ground contemporary living spaces, the Walnut Coffee Table pairs a generous organic-rectangular tabletop with four wide solid timber legs, highlighting uninterrupted American walnut grain.",
    category: "Coffee Tables",
    collectionSlugs: ["living-room"],
    price: 58500,
    availability: "In Stock",
    image: "/images/products/walnut-coffee-table.jpg",
    imageAlt:
      "Minimalist solid American walnut coffee table with a softly rounded beveled top and four sculptural slab legs.",
    images: [
      {
        src: "/images/products/walnut-coffee-table.jpg",
        alt: "Walnut Coffee Table studio three-quarter view.",
      },
      {
        src: "/images/collections/living-room.jpg",
        alt: "Walnut Coffee Table styled in a sunlit living room.",
      },
    ],
    material: "Solid Walnut",
    finish: "Matte natural plant oil",
    color: "Walnut",
    colorOptions: [{ name: "Walnut", swatchHex: "#765B46" }],
    dimensions: "L 130 × W 78 × H 36 cm",
    sku: "FRM-CT-012",
    featured: true,
    newArrival: false,
    releasedOrder: 4,
  },
  {
    id: "prod-fluted-teak-coffee-table",
    slug: "fluted-teak-coffee-table",
    name: "Fluted Drum Coffee Table",
    shortDescription:
      "Lathe-turned solid timber drum coffee table with concentric horizontal fluting and warm grain depth.",
    fullDescription:
      "Turned from sustainably harvested hardwood and finished in warm walnut-toned oil, the Fluted Drum Coffee Table adds tactile rhythm and circular balance in front of linear sofas.",
    category: "Coffee Tables",
    collectionSlugs: ["living-room"],
    price: 52000,
    originalPrice: 59000,
    availability: "In Stock",
    image: "/images/products/fluted-coffee-table.jpg",
    imageAlt:
      "Round lathe-turned fluted wooden drum coffee table styled on a woven wool rug in a calm living room.",
    images: [
      {
        src: "/images/products/fluted-coffee-table.jpg",
        alt: "Fluted Drum Coffee Table in a contemporary living space.",
      },
    ],
    material: "Solid Walnut",
    finish: "Satin matte timber oil",
    color: "Walnut",
    colorOptions: [{ name: "Walnut", swatchHex: "#765B46" }],
    dimensions: "Ø 82 × H 38 cm",
    sku: "FRM-CT-013",
    featured: false,
    newArrival: false,
    releasedOrder: 9,
  },
  {
    id: "prod-arc-oak-side-table",
    slug: "arc-oak-side-table",
    name: "Arc Oak C-Side Table",
    shortDescription:
      "Slender cantilevered solid oak side table engineered to slide effortlessly beside sofas or beds.",
    fullDescription:
      "With its weighted oval base and slim single-column support, the Arc Oak C-Side Table tucks cleanly beneath low-slung upholstery to keep books, tea, or a reading lamp close at hand.",
    category: "Side Tables",
    collectionSlugs: ["living-room", "bedroom"],
    price: 22500,
    availability: "In Stock",
    image: "/images/products/arc-oak-side-table.jpg",
    imageAlt:
      "Slender cantilevered solid oak C-shaped side table beside a sand sofa with an olive cushion.",
    images: [
      {
        src: "/images/products/arc-oak-side-table.jpg",
        alt: "Arc Oak C-Side Table positioned beside a linen sofa.",
      },
    ],
    material: "Solid Oak",
    finish: "Clear matte hardwax oil",
    color: "Natural Oak",
    colorOptions: [{ name: "Natural Oak", swatchHex: "#C9AD88" }],
    dimensions: "W 44 × D 32 × H 60 cm",
    sku: "FRM-ST-014",
    featured: false,
    newArrival: true,
    releasedOrder: 14,
  },
  {
    id: "prod-aalto-round-table",
    slug: "aalto-round-walnut-table",
    name: "Aalto Round Bistro Table",
    shortDescription:
      "Compact round solid walnut table with tapered splayed legs suited for breakfast nooks or generous bedside use.",
    fullDescription:
      "Crafted in richly figured American walnut, the Aalto Round Table transitions naturally between an intimate two-person dining table, a sunlit reading table, or a generous architectural side table.",
    category: "Side Tables",
    collectionSlugs: ["living-room", "dining"],
    price: 46000,
    availability: "Sold Out",
    image: "/images/products/aalto-round-table.jpg",
    imageAlt:
      "Round solid walnut bistro and side table with tapered legs lit by warm angled morning sunlight.",
    images: [
      {
        src: "/images/products/aalto-round-table.jpg",
        alt: "Aalto Round Bistro Table in raking sunlight.",
      },
    ],
    material: "Solid Walnut",
    finish: "Warm oiled walnut",
    color: "Walnut",
    colorOptions: [{ name: "Walnut", swatchHex: "#765B46" }],
    dimensions: "Ø 95 × H 73 cm",
    sku: "FRM-ST-015",
    featured: false,
    newArrival: false,
    releasedOrder: 7,
  },
  {
    id: "prod-kanso-walnut-platform-bed",
    slug: "kanso-walnut-platform-bed",
    name: "Kanso Walnut Platform Bed",
    shortDescription:
      "Low architectural walnut platform bed with integrated floating headboard and bedside ledges.",
    fullDescription:
      "Drawing from quiet Japanese-Nordic joinery, the Kanso Platform Bed frames the mattress with wide chamfered walnut rails and extends seamlessly into low-profile bedside platforms.",
    category: "Beds",
    collectionSlugs: ["bedroom"],
    price: 154000,
    availability: "On Request",
    image: "/images/products/kanso-platform-bed.jpg",
    imageAlt:
      "Kanso low-profile solid walnut platform bed with wide timber headboard, crisp linen bedding, and warm bedside lantern.",
    images: [
      {
        src: "/images/products/kanso-platform-bed.jpg",
        alt: "Kanso Walnut Platform Bed in warm ambient evening light.",
      },
      {
        src: "/images/collections/bedroom.jpg",
        alt: "Walnut platform bed styled in a sunlit contemporary bedroom.",
      },
    ],
    material: "Walnut & Linen",
    finish: "Natural matte walnut veneer & solid timber rails",
    color: "Walnut",
    colorOptions: [
      { name: "Walnut", swatchHex: "#765B46" },
      { name: "Natural Oak", swatchHex: "#C9AD88" },
    ],
    dimensions: "W 216 × L 224 × H 92 cm (Queen / King)",
    sku: "FRM-BD-016",
    featured: true,
    newArrival: false,
    releasedOrder: 10,
  },
  {
    id: "prod-dusk-two-drawer-nightstand",
    slug: "dusk-two-drawer-nightstand",
    name: "Dusk Two-Drawer Nightstand",
    shortDescription:
      "Smoked dark walnut bedside table featuring two soft-close drawers, bronze pulls, and slender tapered legs.",
    fullDescription:
      "Sized cleanly for modern platform beds, the Dusk Nightstand offers concealed bedside storage in wire-brushed smoked walnut with subtle turned bronze hardware.",
    category: "Bedroom Furniture",
    collectionSlugs: ["bedroom"],
    price: 34500,
    availability: "In Stock",
    image: "/images/products/dusk-nightstand.jpg",
    imageAlt:
      "Dusk smoked dark walnut two-drawer nightstand with matte bronze pulls and alabaster lamp beside a linen bed.",
    images: [
      {
        src: "/images/products/dusk-nightstand.jpg",
        alt: "Dusk Two-Drawer Nightstand styled beside an upholstered bed.",
      },
    ],
    material: "Smoked Walnut",
    finish: "Wire-brushed espresso stain · Aged bronze pulls",
    color: "Charcoal",
    colorOptions: [
      { name: "Charcoal", swatchHex: "#292723" },
      { name: "Walnut", swatchHex: "#765B46" },
    ],
    dimensions: "W 58 × D 44 × H 62 cm",
    sku: "FRM-BF-017",
    featured: false,
    newArrival: false,
    releasedOrder: 11,
  },
  {
    id: "prod-sora-walnut-credenza",
    slug: "sora-walnut-credenza",
    name: "Sora Walnut Credenza",
    shortDescription:
      "Minimalist flat-front walnut sideboard with recessed drawer pulls and splayed architectural legs.",
    fullDescription:
      "Designed to anchor dining rooms or media walls without visual clutter, the Sora Credenza combines three handleless drawers with dual soft-close cabinet doors in continuous grain-matched walnut.",
    category: "Storage Furniture",
    collectionSlugs: ["living-room", "dining"],
    price: 118000,
    availability: "In Stock",
    image: "/images/products/sora-credenza.jpg",
    imageAlt:
      "Sora flat-front solid walnut sideboard credenza with splayed legs and warm plaster wall backdrop.",
    images: [
      {
        src: "/images/products/sora-credenza.jpg",
        alt: "Sora Walnut Credenza front architectural view.",
      },
      {
        src: "/images/story/forma-philosophy.jpg",
        alt: "Handcrafted solid walnut joinery detail in the FORMA atelier.",
      },
    ],
    material: "Solid Walnut",
    finish: "Satin matte oil · Concealed soft-close hardware",
    color: "Walnut",
    colorOptions: [{ name: "Walnut", swatchHex: "#765B46" }],
    dimensions: "W 180 × D 46 × H 78 cm",
    sku: "FRM-STG-018",
    featured: true,
    newArrival: false,
    releasedOrder: 12,
  },
  {
    id: "prod-linear-steel-shelving",
    slug: "linear-steel-shelving-system",
    name: "Linear Steel Shelving System",
    shortDescription:
      "Architectural wall-mounted shelving in matte charcoal powder-coated steel with slender vertical uprights.",
    fullDescription:
      "Engineered from folded 3mm steel plates and slim upright rails, the Linear Shelving System creates an airy backdrop for books, ceramics, and ambient table lighting.",
    category: "Storage Furniture",
    collectionSlugs: ["living-room"],
    price: 89000,
    availability: "On Request",
    image: "/images/products/linear-shelving.jpg",
    imageAlt:
      "Linear wall-mounted shelving system in matte charcoal steel styled with glowing table lamps and ceramics.",
    images: [
      {
        src: "/images/products/linear-shelving.jpg",
        alt: "Linear Steel Shelving System styled with warm ambient lamps.",
      },
    ],
    material: "Powder-Coated Steel",
    finish: "Fine-texture matte charcoal powder coat",
    color: "Charcoal",
    colorOptions: [{ name: "Charcoal", swatchHex: "#292723" }],
    dimensions: "W 145 × D 32 × H 178 cm",
    sku: "FRM-STG-019",
    featured: false,
    newArrival: true,
    releasedOrder: 20,
  },
  {
    id: "prod-fluted-stoneware-vessels",
    slug: "fluted-stoneware-vessel-trio",
    name: "Fluted Stoneware Vessel Trio",
    shortDescription:
      "Hand-cast matte stoneware vessels in warm sand, ochre, and mineral charcoal finishes.",
    fullDescription:
      "Thrown and fluted in small batches, this trio of matte stoneware vessels brings subtle vertical texture and earthy mineral warmth to dining tables, credenzas, and open shelving.",
    category: "Lighting & Objects",
    collectionSlugs: ["living-room", "dining"],
    price: 9800,
    availability: "In Stock",
    image: "/images/products/fluted-stoneware-vessels.jpg",
    imageAlt:
      "Set of matte fluted stoneware ceramic vessels in sand, warm ochre, and charcoal tones on natural linen.",
    images: [
      {
        src: "/images/products/fluted-stoneware-vessels.jpg",
        alt: "Fluted Stoneware Vessel Trio arranged on linen.",
      },
      {
        src: "/images/products/textured-terracotta-vessels.jpg",
        alt: "Hand-textured stoneware vases in terracotta clay and olive glaze.",
      },
    ],
    material: "Stoneware Ceramic",
    finish: "Unglazed matte exterior · Waterproof glazed interior",
    color: "Sand",
    colorOptions: [
      { name: "Sand", swatchHex: "#DCD3C5" },
      { name: "Terracotta", swatchHex: "#B87558" },
      { name: "Charcoal", swatchHex: "#292723" },
    ],
    dimensions: "H 18–26 cm × Ø 12–15 cm",
    sku: "FRM-OB-020",
    featured: false,
    newArrival: false,
    releasedOrder: 13,
  },
];

export const catalogProducts: Product[] = rawCatalogProducts.map((product) => {
  const model3D = getProduct3DConfig(product.slug);
  return {
    ...product,
    model3D,
    has3DModel: Boolean(model3D),
  };
});

export function getAllProducts(): Product[] {
  return catalogProducts;
}

export function getProductBySlug(slug: string): Product | undefined {
  return catalogProducts.find((product) => product.slug === slug);
}

export function isProductWith3D(product: Product): product is ProductWith3D {
  return Boolean(
    product.has3DModel &&
      product.model3D &&
      product.model3D.modelUrl.trim().length > 0,
  );
}

export function get3DEnabledProducts(): ProductWith3D[] {
  return catalogProducts.filter(isProductWith3D);
}

export function getProductsByCollection(slug: CollectionSlug): Product[] {
  return catalogProducts.filter((product) =>
    product.collectionSlugs.includes(slug),
  );
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = catalogProducts.filter(
    (candidate) =>
      candidate.id !== product.id && candidate.category === product.category,
  );
  const sameCollection = catalogProducts.filter(
    (candidate) =>
      candidate.id !== product.id &&
      candidate.category !== product.category &&
      candidate.collectionSlugs.some((slug) =>
        product.collectionSlugs.includes(slug),
      ),
  );
  const rest = catalogProducts.filter(
    (candidate) =>
      candidate.id !== product.id &&
      !sameCategory.includes(candidate) &&
      !sameCollection.includes(candidate),
  );

  return [...sameCategory, ...sameCollection, ...rest].slice(0, limit);
}
