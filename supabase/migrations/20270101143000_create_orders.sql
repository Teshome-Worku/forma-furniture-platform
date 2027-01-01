create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_city text not null,
  delivery_address text not null,
  notes text not null default '',
  status text not null default 'Pending'
    check (status in ('Pending', 'Confirmed', 'In Delivery', 'Completed', 'Cancelled')),
  subtotal_etb integer not null check (subtotal_etb >= 0),
  item_count integer not null check (item_count > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text not null,
  sku text not null,
  finish_color text not null,
  unit_price_etb integer not null check (unit_price_etb >= 0),
  quantity integer not null check (quantity > 0),
  line_total_etb integer not null check (line_total_etb >= 0)
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
  before update on public.orders
  for each row
  execute function public.set_updated_at();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Keep customer order details private: no public SELECT/UPDATE/DELETE policies.
-- Only service_role (admin server actions & server API route) can read/manage orders.
grant select, insert, update, delete on table public.orders to service_role;
grant select, insert, update, delete on table public.order_items to service_role;

-- Allow storefront API fallback insert when running without service role key
drop policy if exists "Allow order submission" on public.orders;
create policy "Allow order submission"
  on public.orders
  for insert
  to anon, authenticated
  with check (status = 'Pending' and item_count > 0 and subtotal_etb >= 0);

drop policy if exists "Allow order item submission" on public.order_items;
create policy "Allow order item submission"
  on public.order_items
  for insert
  to anon, authenticated
  with check (quantity > 0 and unit_price_etb >= 0 and line_total_etb >= 0);

grant insert on table public.orders to anon, authenticated;
grant insert on table public.order_items to anon, authenticated;
