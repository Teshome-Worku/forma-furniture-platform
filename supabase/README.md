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

## First FORMA administrator

The `admin_memberships` and `grant_admin_membership_seed` migrations must both be applied before using the admin setup command. The latter grants INSERT only to Supabase's trusted `service_role`; client RLS policies remain unchanged. To create or reuse the first administrator from the repository, run this command in a VS Code terminal:

```bash
npm run seed:admin
```

Before running it, configure `FORMA_ADMIN_NAME`, `FORMA_ADMIN_EMAIL`, and `FORMA_ADMIN_PASSWORD` in `apps/admin/.env.local`, alongside `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_URL` (or the existing `NEXT_PUBLIC_SUPABASE_URL`). The script loads those values in memory. A new user is created with confirmed email and the supplied full name in user metadata; an existing matching account has its password and full name updated. In either case the Auth UUID is idempotently inserted into `public.admin_users`. It never prints addresses, user IDs, passwords, or keys.

Alternatively, from the Supabase SQL Editor using a trusted project-owner session, locate the registered account and insert its UUID into the protected allowlist:

```sql
select id, email from auth.users where email = 'admin@example.com';

insert into public.admin_users (user_id)
select id from auth.users where email = 'admin@example.com';
```

Replace the email with the registered account’s address. Run this only from the trusted SQL Editor. The application roles have SELECT-only access to their own membership row and cannot insert, update, or delete administrator memberships. Do not assign admin status through user metadata or a browser request.
