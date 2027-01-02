import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import ui from "../admin-ui.module.css";
import { SubscribersManager, type AdminSubscriber } from "./subscribers-manager";

export const metadata = { title: "Subscribers | ZED Furniture Admin" };
export const instant = false;

export default async function SubscribersPage() {
  await requireAdmin();
  const service = createAdminServiceClient();

  const { data, error } = await service
    .from("newsletter_subscribers")
    .select("id, email, source, created_at")
    .order("created_at", { ascending: false });

  let permissionError: string | null = null;
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") {
      permissionError =
        "The newsletter_subscribers table is not set up yet. Run supabase/migrations/20261230100500_newsletter_subscribers.sql in Supabase SQL Editor and refresh.";
    } else if (error.code === "42501") {
      permissionError =
        "Missing service_role permissions on public.newsletter_subscribers. Re-run supabase/migrations/20261230100500_newsletter_subscribers.sql in Supabase SQL Editor.";
    } else {
      permissionError = error.message || "Unable to load subscribers.";
    }
  }

  const subscribers: AdminSubscriber[] = (data ?? []).map((row) => ({
    id: String(row.id),
    email: String(row.email),
    source: String(row.source ?? "footer"),
    createdAt: String(row.created_at),
  }));

  return (
    <section aria-labelledby="subscribers-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Audience</p>
          <h1 className={ui.title} id="subscribers-title">
            Newsletter subscribers
          </h1>
          <p className={ui.subtitle}>
            View, search, copy, export, or remove emails collected from the
            storefront footer.
          </p>
        </div>
      </header>

      {permissionError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>Database setup required</p>
          <p style={{ margin: 0 }}>{permissionError}</p>
        </div>
      ) : null}

      <SubscribersManager subscribers={subscribers} />
    </section>
  );
}
