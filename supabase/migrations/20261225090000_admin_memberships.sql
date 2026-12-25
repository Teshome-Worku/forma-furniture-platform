-- Explicit admin membership. Authenticated users can only read their own row;
-- no client role receives write privileges on this table.
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);

alter table public.admin_users enable row level security;
alter table public.admin_users force row level security;

revoke all on table public.admin_users from anon, authenticated;
grant select on table public.admin_users to authenticated;

create policy "Admins can read their own membership"
  on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()));

comment on table public.admin_users is
  'Trusted administrator allowlist. Assign memberships only from trusted database access, never from app clients.';
