-- Newsletter subscribers captured from the storefront footer.
-- Emails are private: public clients can only insert valid addresses (no SELECT/UPDATE/DELETE).
-- Admin workspace (service_role) has full read/manage access.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'footer',
  created_at timestamptz not null default now(),
  constraint newsletter_subscribers_email_check
    check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$')
);

alter table public.newsletter_subscribers enable row level security;

revoke all on table public.newsletter_subscribers from anon, authenticated;
grant insert on table public.newsletter_subscribers to anon, authenticated;
grant select, insert, update, delete on table public.newsletter_subscribers to service_role;

create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$');

comment on table public.newsletter_subscribers is
  'Storefront newsletter email list. Public clients may only insert; reading is restricted to trusted server/admin access.';
