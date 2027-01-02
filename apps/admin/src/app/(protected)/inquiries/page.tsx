import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import ui from "../admin-ui.module.css";
import type { InquiryStatus } from "./inquiries-actions";
import { InquiriesManager, type AdminInquiry } from "./inquiries-manager";

export const metadata = { title: "Inquiries | ZED Furniture Admin" };
export const instant = false;

type Row = Record<string, unknown>;

export default async function InquiriesPage() {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const { data, error } = await sb
    .from("contact_inquiries")
    .select("id, name, email, phone, topic, message, status, created_at")
    .order("created_at", { ascending: false });

  const migrationError =
    error?.code === "PGRST205" || error?.code === "42P01"
      ? "Run the SQL migration `supabase/migrations/20270101150000_create_contact_inquiries.sql` in your Supabase SQL Editor to enable Inquiries."
      : error
        ? error.message
        : null;

  const inquiries: AdminInquiry[] = ((data as unknown as Row[] | null) ?? []).map(
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone ?? ""),
      topic: String(row.topic),
      message: String(row.message),
      status: String(row.status) as InquiryStatus,
      createdAt: String(row.created_at),
    }),
  );

  return (
    <section aria-labelledby="inquiries-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Audience</p>
          <h1 className={ui.title} id="inquiries-title">
            Inquiries
          </h1>
          <p className={ui.subtitle}>
            Review messages submitted through the storefront contact page.
          </p>
        </div>
      </header>

      {migrationError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>One-time database setup needed</p>
          <p style={{ margin: 0 }}>{migrationError}</p>
        </div>
      ) : null}

      <InquiriesManager inquiries={inquiries} />
    </section>
  );
}
