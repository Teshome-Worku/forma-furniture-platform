create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  topic text not null default 'General Inquiry'
    check (topic in ('General Inquiry', 'Custom Order', 'Showroom Visit', 'Trade & Interior Design', 'Delivery & Support')),
  message text not null,
  status text not null default 'New'
    check (status in ('New', 'Replied', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_inquiries_created_at_idx
  on public.contact_inquiries (created_at desc);
create index if not exists contact_inquiries_status_idx
  on public.contact_inquiries (status);

drop trigger if exists set_contact_inquiries_updated_at on public.contact_inquiries;
create trigger set_contact_inquiries_updated_at
  before update on public.contact_inquiries
  for each row
  execute function public.set_updated_at();

alter table public.contact_inquiries enable row level security;

-- Keep customer contact messages strictly private: no public SELECT/UPDATE/DELETE.
grant select, insert, update, delete on table public.contact_inquiries to service_role;

-- Allow storefront API fallback insert when running without service role key
drop policy if exists "Allow contact inquiry submission" on public.contact_inquiries;
create policy "Allow contact inquiry submission"
  on public.contact_inquiries
  for insert
  to anon, authenticated
  with check (status = 'New' and char_length(trim(message)) >= 10);

grant insert on table public.contact_inquiries to anon, authenticated;
