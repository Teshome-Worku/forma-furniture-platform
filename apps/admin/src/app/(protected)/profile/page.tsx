import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import ui from "../admin-ui.module.css";
import { ProfileManager } from "./profile-manager";

export const metadata = { title: "Profile | FORMA Admin" };
export const instant = false;

export default async function ProfilePage() {
  const admin = await requireAdmin();
  const service = createAdminServiceClient();
  const { data } = await service.auth.admin.getUserById(admin.id);
  const user = data?.user;

  const fullName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";

  return (
    <section aria-labelledby="profile-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Account</p>
          <h1 className={ui.title} id="profile-title">
            Profile
          </h1>
          <p className={ui.subtitle}>
            Manage your administrator display name and password.
          </p>
        </div>
      </header>

      <ProfileManager
        initialName={fullName}
        email={admin.email}
        createdAt={user?.created_at ?? null}
        lastSignInAt={user?.last_sign_in_at ?? null}
      />
    </section>
  );
}
