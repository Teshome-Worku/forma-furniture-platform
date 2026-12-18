# FORMA — Furniture & Interior Visualization Platform

**A new way to experience furniture and interior spaces.**

FORMA is an ambitious furniture commerce and interior visualization platform designed to bring the furniture shopping experience closer to reality.

The idea goes beyond browsing product images. FORMA aims to let customers explore furniture, interact with realistic 3D models, customize materials and finishes, and visualize how furniture could look in their own spaces.

## Vision

We are building a digital furniture experience that brings together:

- **Furniture Commerce** — Discover, explore, and shop furniture through an intuitive online store.
- **Interactive 3D Showroom** — Rotate, zoom, inspect, and customize furniture in an interactive 3D environment.
- **Interior Visualization** — Experiment with furniture placement and explore how different pieces fit into interior spaces.
- **Smart Shopping Experience** — Make more informed furniture decisions through product specifications, dimensions, and visual exploration.

## Repository structure

This repository uses npm workspaces and contains two independent Next.js applications. Deploy each Vercel project from its own root directory (`apps/storefront` or `apps/admin`).

```text
apps/
  storefront/   Customer facing application (forma.kenandev.tech)
  admin/        Administration application (admin.kenandev.tech)
packages/
  brand/        FORMA colors, typography, and CSS tokens
  ui/           Shared React UI components
  types/        Shared TypeScript types
```

Both apps have their own `package.json`, Next.js config, TypeScript config, and App Router entry points. Shared workspace packages are imported by package name and transpiled by Next.js.

## Development

Install dependencies once from the repository root:

```bash
npm install
```

Run either application independently:

```bash
npm run dev:storefront
npm run dev:admin
```

Build either application independently:

```bash
npm run build:storefront
npm run build:admin
```

The default `npm run dev` starts the storefront. The two applications are deployable separately and can share the same Supabase project when backend work is introduced.

## Technology

The planned technology stack includes:

- Next.js
- TypeScript
- Tailwind CSS
- Supabase (planned; not yet integrated)
- Three.js / React Three Fiber
- GLB / glTF 3D models

## Project Status

**Currently in development.**

FORMA is being developed incrementally, starting with its separate storefront and administration application foundations before expanding into commerce, backend integration, interactive 3D experiences, and interior visualization.

## Project Goal

To create a polished, production-oriented platform that combines modern e-commerce with immersive 3D experiences and practical interior visualization.

---

*FORMA — Experience furniture beyond the image.*
