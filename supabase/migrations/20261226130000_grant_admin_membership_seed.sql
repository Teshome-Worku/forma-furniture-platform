-- Permit only the trusted server-side service role to seed administrator
-- memberships. RLS and authenticated/anonymous client privileges are unchanged.
grant select, insert, update on table public.admin_users to service_role;
