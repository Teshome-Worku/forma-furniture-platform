-- Allow the trusted server-side service role to revoke administrator
-- memberships from public.admin_users. Anonymous and authenticated client
-- privileges remain unchanged.
grant delete on table public.admin_users to service_role;
