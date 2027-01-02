import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import ui from "../admin-ui.module.css";
import { TeamManager, type AdminTeamMember } from "./team-manager";

export const metadata = { title: "Team | ZED Furniture Admin" };
export const instant = false;

export default async function TeamPage() {
  const currentAdmin = await requireAdmin();
  const service = createAdminServiceClient();

  const [membershipRes, usersRes] = await Promise.all([
    service
      .from("admin_users")
      .select("user_id, created_at")
      .order("created_at", { ascending: true }),
    service.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  const errorMessage =
    membershipRes.error?.message || usersRes.error?.message || null;

  const userMap = new Map(
    (usersRes.data?.users ?? []).map((user) => [user.id, user]),
  );

  const members: AdminTeamMember[] = (membershipRes.data ?? []).map((row) => {
    const userId = String(row.user_id);
    const authUser = userMap.get(userId);
    const meta = (authUser?.user_metadata ?? {}) as Record<string, unknown>;

    return {
      userId,
      email: authUser?.email ?? "Unknown email",
      fullName: typeof meta.full_name === "string" ? meta.full_name : "",
      jobTitle: typeof meta.job_title === "string" ? meta.job_title : "",
      avatarUrl: typeof meta.avatar_url === "string" ? meta.avatar_url : null,
      confirmed: Boolean(authUser?.email_confirmed_at),
      addedAt: String(row.created_at),
      lastSignInAt: authUser?.last_sign_in_at ?? null,
    };
  });

  return (
    <section aria-labelledby="team-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Access</p>
          <h1 className={ui.title} id="team-title">
            Team &amp; admins
          </h1>
          <p className={ui.subtitle}>
            Invite new administrators, manage workspace access, and revoke
            accounts when needed.
          </p>
        </div>
      </header>

      {errorMessage ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>Unable to load team members</p>
          <p style={{ margin: 0 }}>{errorMessage}</p>
        </div>
      ) : null}

      <TeamManager members={members} currentAdminId={currentAdmin.id} />
    </section>
  );
}
