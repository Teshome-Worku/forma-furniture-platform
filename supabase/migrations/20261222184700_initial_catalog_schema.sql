-- FORMA Initial Catalog Schema
-- Tables: categories, collections, products, product_images, product_finishes, product_collections

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text not null,
  description text not null,
  editorial_intro text not null,
  image_url text not null,
  image_alt text not null,
  orientation text not null check (orientation in ('landscape', 'portrait')),
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text not null unique,
  name text not null,
  short_description text not null,
  full_description text not null,
  category_id uuid not null references public.categories(id) on delete restrict,
  price_etb integer not null check (price_etb >= 0),
  original_price_etb integer check (original_price_etb is null or original_price_etb > price_etb),
  availability text not null check (availability in ('In Stock', 'Sold Out', 'On Request')),
  material text not null,
  finish_summary text not null,
  dimensions text not null,
  featured boolean not null default false,
  new_arrival boolean not null default false,
  released_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text not null,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (product_id, sort_order)
);

create table public.product_finishes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  swatch_hex text not null check (swatch_hex ~ '^#[0-9A-Fa-f]{6}$'),
  is_default boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, name)
);

create table public.product_collections (
  product_id uuid not null references public.products(id) on delete cascade,
  collection_id uuid not null references public.collections(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (product_id, collection_id)
);

-- ---------------------------------------------------------------------------
-- 2. Indexes
-- ---------------------------------------------------------------------------

create unique index idx_product_images_one_primary
  on public.product_images (product_id)
  where is_primary = true;

create unique index idx_product_finishes_one_default
  on public.product_finishes (product_id)
  where is_default = true;

create index idx_products_category_id
  on public.products (category_id);

create index idx_products_availability
  on public.products (availability);

create index idx_products_featured_released
  on public.products (featured desc, released_order asc);

create index idx_product_collections_collection_id
  on public.product_collections (collection_id);

-- ---------------------------------------------------------------------------
-- 3. updated_at Triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_categories_updated_at
  before update on public.categories
  for each row
  execute function public.set_updated_at();

create trigger trg_collections_updated_at
  before update on public.collections
  for each row
  execute function public.set_updated_at();

create trigger trg_products_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ---------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_finishes enable row level security;
alter table public.product_collections enable row level security;

-- Public read access for published catalog records only.
-- No INSERT/UPDATE/DELETE policies are defined, so all client writes are denied.

create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

create policy "Public can read published collections"
  on public.collections
  for select
  to anon, authenticated
  using (is_published = true);

create policy "Public can read published products"
  on public.products
  for select
  to anon, authenticated
  using (is_published = true);

create policy "Public can read images of published products"
  on public.product_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_images.product_id
        and p.is_published = true
    )
  );

create policy "Public can read finishes of published products"
  on public.product_finishes
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_finishes.product_id
        and p.is_published = true
    )
  );

create policy "Public can read published product collections"
  on public.product_collections
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_collections.product_id
        and p.is_published = true
    )
    and exists (
      select 1
      from public.collections c
      where c.id = product_collections.collection_id
        and c.is_published = true
    )
  );
