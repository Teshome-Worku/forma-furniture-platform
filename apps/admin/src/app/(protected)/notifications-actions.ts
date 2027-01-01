"use server";

import { requireAdmin } from "@/lib/admin-auth";
import { formatEtb } from "@/lib/catalog-types";
import { createAdminServiceClient } from "@/lib/supabase/admin";

export type AdminNotificationItem = {
  id: string;
  type: "order" | "inquiry" | "subscriber";
  title: string;
  subtitle: string;
  href: string;
  createdAt: string;
  badge?: string;
};

export async function getAdminNotificationsAction(): Promise<{
  items: AdminNotificationItem[];
}> {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const [ordersRes, inquiriesRes, subsRes] = await Promise.all([
    sb
      .from("orders")
      .select("id, order_number, customer_name, subtotal_etb, status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    sb
      .from("contact_inquiries")
      .select("id, name, topic, status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    sb
      .from("newsletter_subscribers")
      .select("id, email, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const items: AdminNotificationItem[] = [];

  if (!ordersRes.error && Array.isArray(ordersRes.data)) {
    for (const row of ordersRes.data) {
      items.push({
        id: `order:${String(row.id)}`,
        type: "order",
        title: `New order ${String(row.order_number)}`,
        subtitle: `${String(row.customer_name)} · ${formatEtb(Number(row.subtotal_etb))}`,
        href: "/orders",
        createdAt: String(row.created_at),
        badge: String(row.status),
      });
    }
  }

  if (!inquiriesRes.error && Array.isArray(inquiriesRes.data)) {
    for (const row of inquiriesRes.data) {
      items.push({
        id: `inquiry:${String(row.id)}`,
        type: "inquiry",
        title: `Inquiry from ${String(row.name)}`,
        subtitle: String(row.topic),
        href: "/inquiries",
        createdAt: String(row.created_at),
        badge: String(row.status),
      });
    }
  }

  if (!subsRes.error && Array.isArray(subsRes.data)) {
    for (const row of subsRes.data) {
      items.push({
        id: `subscriber:${String(row.id)}`,
        type: "subscriber",
        title: "New newsletter subscriber",
        subtitle: String(row.email),
        href: "/subscribers",
        createdAt: String(row.created_at),
      });
    }
  }

  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return { items: items.slice(0, 15) };
}
