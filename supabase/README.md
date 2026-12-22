# FORMA — Supabase Local Project & Configuration

This directory holds SQL migrations and seed scripts for FORMA's shared Supabase PostgreSQL backend used by `apps/storefront` and `apps/admin`.

## 1. Required Environment Variables

Both `apps/storefront/.env.example` and `apps/admin/.env.example` define:

- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL (`https://YOUR_PROJECT_ID.supabase.co`).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase public `anon` / publishable key (safe for browser use with Row Level Security enabled).
- `SUPABASE_SERVICE_ROLE_KEY` — Your Supabase `service_role` secret key (**server-only**).

### Security Rules

- **NEVER** expose `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix or import it in client components. It bypasses Row Level Security (RLS).
- **NEVER** commit `.env`, `.env.local`, or `.env.*.local` files containing real credentials. `.gitignore` ignores `.env*` while tracking `!.env.example`.

## 2. Obtaining Your Supabase Credentials

1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **Project Settings → API** (or **Data API / API Keys**).
3. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public** (or publishable) key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (keep strictly server-side)

## 3. Local Environment Setup

Copy `.env.example` to `.env.local` in each app and fill in your credentials:

```bash
cp apps/storefront/.env.example apps/storefront/.env.local
cp apps/admin/.env.example apps/admin/.env.local
```

## 4. Migration Workflow (Supabase CLI)

Once schema migrations are added under `supabase/migrations/`:

```bash
# Link to your remote Supabase project (once)
npx supabase link --project-ref YOUR_PROJECT_ID

# Push pending migrations to the linked project
npx supabase db push

# Or reset & seed a local Supabase instance
npx supabase db reset
```
