# ZED Furniture — Full-Stack Commerce & 3D Showroom Platform

**Contemporary furniture commerce paired with an interactive 3D studio showroom and a full administration workspace.**

ZED Furniture is a production-oriented monorepo built with Next.js App Router, TypeScript, Supabase (PostgreSQL, Auth, Storage, RLS), and Three.js / React Three Fiber. It ships two independently deployable applications—a customer-facing editorial storefront and a role-protected admin dashboard—backed by one shared Supabase project.

---

## Key Features

### Customer Storefront (`apps/storefront`)
- **Editorial Brand Storefront** — Warm Ivory, Charcoal, Forest Green, Walnut, and Sand palette with Cormorant Garamond & Manrope typography and custom **ZED Furniture** monogram logo and favicon.
- **Live Supabase Catalog** — Browse furniture by category, room collection, material, finish, availability (`In Stock`, `On Request`, `Sold Out`), price, and search query, with persistent Grid/List views.
- **Interactive 3D Showroom (`/3d-experience` & `/3d-experience/[slug]`)** — Reusable React Three Fiber / Three.js viewer (`Product3DViewer`) powered by a centralized `product3DRegistry`, supporting 360° orbit, zoom, camera reset, studio lighting, shadows, and static image fallbacks. Currently showcases the **Contemporary Sofa** and **Sculpted Lounge Chair** GLB models.
- **Shopping Bag & Wishlist** — Persistent client-side state (`localStorage`) with finish selection, quantity guards, live header badge counts, and Move-to-Bag from wishlist.
- **Order Checkout & Live Order Tracking** — `/checkout` submits requests via `POST /api/orders` (server-side price validation from Supabase to prevent tampering) with copyable order numbers (`FRM-YYYYMMDD-XXXX`). `/orders/track` lets customers check fulfillment progress (`Order received → Confirmed → In delivery → Completed`, or `Cancelled`) with manual & automatic refresh via a secure `lookup_order` RPC.
- **Contact & Custom Inquiries (`/contact`)** — Prefilled from **Request availability** on `On Request` product pages (piece name, SKU, selected finish), saving directly to Supabase.
- **Newsletter Signup** — Footer subscription backed by `POST /api/newsletter` and `public.newsletter_subscribers`.
- **SEO & Social Sharing** — Dynamic Open Graph preview image (`opengraph-image.tsx`), `robots.ts`, `sitemap.ts`, and semantic/accessible markup.

### Admin Dashboard (`apps/admin`)
- **Secure Auth & 2FA/MFA** — Protected by Supabase Auth + `public.admin_users` membership verification, optional TOTP authenticator app 2FA (`/sign-in/verify-mfa`), and `aal2` enforcement.
- **Analytics Overview (`/dashboard`)** — Live Supabase KPI cards (Products, In Stock, Catalog Value in ETB, Audience & Team), horizontal category bar chart, interactive availability donut chart, ETB price tier column chart, room collection bars, and recently updated products.
- **Catalog Management** — Full CRUD for **Products** (pagination, search/filters, reset filters, Supabase Storage image uploads, finish swatches, `3D ↗` links, redirect + toast after save), **Collections** (modal CRUD), and **Categories**.
- **Orders (`/orders`)** — Forward-only status workflow (`Pending → Confirmed → In Delivery → Completed`, or `Cancelled`; terminal statuses locked server-side and in UI), search/filter, details modal, pagination, and delete confirmation.
- **Inquiries (`/inquiries`)** — Manage customer contact & custom-order requests with status tracking (`New → Replied → Archived`), full message modal, and one-click email reply.
- **Subscribers (`/subscribers`)** — Search, copy emails, export CSV, and delete newsletter subscribers.
- **Team & Admin Users (`/team`)** — Invite new administrators via email or temporary password and revoke access (blocks self-removal and removing the last admin).
- **Profile & Security (`/profile`)** — Avatar upload/replace/remove, display name/phone/role title (Save button disabled until changed), verified email change, password change, active session sign-out across devices, and TOTP 2FA setup.
- **Real-Time Notifications & Toast Feedback** — Header bell alerts for new orders, inquiries, and subscribers (clears once read), plus top-right floating toasts with shrinking progress bars across both apps.
- **Responsive Shell** — Desktop collapsible sidebar rail (persisted in `localStorage`) and mobile slide-over drawer.

---

## Architecture

```mermaid
flowchart LR
  Customer["Customer Browser"] --> SF["apps/storefront (Next.js 16)"]
  AdminUser["Admin Browser"] --> AD["apps/admin (Next.js 16)"]

  subgraph Packages["Shared Workspace Packages"]
    Brand["@forma/brand (Tokens)"]
    UI["@forma/ui (Logo & Wordmark)"]
    Types["@forma/types (Types)"]
  end

  SF --> Packages
  AD --> Packages

  SF -->|"Public catalog reads + API routes"| SB["Supabase (Postgres + Auth + Storage)"]
  AD -->|"Authenticated admin + service_role actions"| SB
```

### Repository Structure

```text
apps/
  storefront/      Customer-facing storefront (Next.js 16, port 3000)
  admin/           Administration dashboard (Next.js 16, port 3001)
packages/
  brand/           Design tokens, color palette, typography CSS variables
  ui/              Shared brand mark (<FormaMark />) & lockup (<FormaWordmark />)
  types/           Shared TypeScript types
supabase/
  migrations/      PostgreSQL schema, RLS policies, grants, and RPC functions
  seed.sql         Initial catalog seed data (10 categories, 4 collections, 20 products)
scripts/
  seed-admin.mjs   Helper script to create/verify initial admin account
```

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript 5
- **UI & Styling:** React 19, CSS Modules, Tailwind CSS 4, Cormorant Garamond & Manrope
- **3D Rendering:** Three.js, React Three Fiber, Drei, GLB/WebP optimized models
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, Auth, MFA/TOTP, Storage)

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` in both apps:

**`apps/storefront/.env.local`**
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY   # optional server-only
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**`apps/admin/.env.local`**
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY   # required server-only
NEXT_PUBLIC_STOREFRONT_URL=http://localhost:3000
```

### 3. Apply Supabase migrations (in order)
Run each file in `supabase/migrations/` in your Supabase SQL Editor (or via Supabase CLI):

1. `20261222184700_initial_catalog_schema.sql`
2. `20261224070000_grant_public_catalog_reads.sql`
3. `20261225090000_admin_memberships.sql`
4. `20261226130000_grant_admin_membership_seed.sql`
5. `20261229224500_grant_service_role_catalog_admin.sql`
6. `20261230100500_newsletter_subscribers.sql`
7. `20270101083000_grant_admin_users_delete.sql`
8. `20270101143000_create_orders.sql`
9. `20270101150000_create_contact_inquiries.sql`
10. `20270102085000_add_order_tracking_rpc.sql`

Then run `supabase/seed.sql` to populate the demonstration catalog.

### 4. Run locally
```bash
npm run dev:storefront   # http://localhost:3000
npm run dev:admin        # http://localhost:3001
```

---

## Deploying to Vercel

Deploy each application as its own Vercel project connected to this repository:

| Project | Root Directory | Required Env Vars |
| --- | --- | --- |
| **Storefront** | `apps/storefront` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` *(optional: `SUPABASE_SERVICE_ROLE_KEY`)* |
| **Admin** | `apps/admin` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_STOREFRONT_URL` |

Before going live:
1. Enable **TOTP Multi-Factor Authentication** in Supabase Dashboard → Authentication → MFA.
2. Add your production **Admin** callback URL (`https://<admin-domain>/auth/callback`) under Supabase Authentication → URL Configuration → Redirect URLs.
3. Ensure the **`catalog-images`** Storage bucket exists and is set to **Public** for product, collection, and avatar uploads.

---

*ZED Furniture — Considered contemporary furniture, brought to life in 3D.*
