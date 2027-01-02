import { headers } from "next/headers";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import ui from "../admin-ui.module.css";
import { ProfileManager } from "./profile-manager";

export const metadata = { title: "Profile | ZED Furniture Admin" };
export const instant = false;

function parseDeviceLabel(userAgent: string): string {
  if (!userAgent) return "Unknown browser";

  let browser = "Browser";
  if (userAgent.includes("Edg/")) browser = "Microsoft Edge";
  else if (userAgent.includes("Firefox/")) browser = "Firefox";
  else if (userAgent.includes("Chrome/") && !userAgent.includes("Edg/"))
    browser = "Chrome";
  else if (userAgent.includes("Safari/") && !userAgent.includes("Chrome/"))
    browser = "Safari";

  let os = "Unknown OS";
  if (userAgent.includes("Windows")) os = "Windows";
  else if (userAgent.includes("Mac OS X")) os = "macOS";
  else if (userAgent.includes("Android")) os = "Android";
  else if (userAgent.includes("iPhone") || userAgent.includes("iPad"))
    os = "iOS";
  else if (userAgent.includes("Linux")) os = "Linux";

  return `${browser} on ${os}`;
}

export default async function ProfilePage() {
  const admin = await requireAdmin();
  const service = createAdminServiceClient();
  const supabase = await createClient();
  const headerStore = await headers();

  const [{ data }, { data: sessionData }] = await Promise.all([
    service.auth.admin.getUserById(admin.id),
    supabase.auth.getSession(),
  ]);

  const user = data?.user;
  const session = sessionData?.session;

  const fullName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";
  const avatarUrl =
    typeof user?.user_metadata?.avatar_url === "string"
      ? user.user_metadata.avatar_url
      : null;
  const phone =
    typeof user?.user_metadata?.phone === "string"
      ? user.user_metadata.phone
      : "";
  const jobTitle =
    typeof user?.user_metadata?.job_title === "string"
      ? user.user_metadata.job_title
      : "";

  const currentDevice = parseDeviceLabel(headerStore.get("user-agent") ?? "");
  const sessionExpiresAt =
    typeof session?.expires_at === "number"
      ? new Date(session.expires_at * 1000).toISOString()
      : null;

  return (
    <section aria-labelledby="profile-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Account</p>
          <h1 className={ui.title} id="profile-title">
            Profile
          </h1>
          <p className={ui.subtitle}>
            Manage your profile picture, contact details, role title, email,
            password, two-factor authentication, and active sessions.
          </p>
        </div>
      </header>

      <ProfileManager
        initialName={fullName}
        initialPhone={phone}
        initialJobTitle={jobTitle}
        initialAvatarUrl={avatarUrl}
        email={admin.email}
        pendingEmail={user?.new_email ?? null}
        createdAt={user?.created_at ?? null}
        lastSignInAt={user?.last_sign_in_at ?? null}
        currentDevice={currentDevice}
        sessionExpiresAt={sessionExpiresAt}
      />
    </section>
  );
}
