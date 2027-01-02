import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import ui from "../admin-ui.module.css";
import type { OrderStatus } from "./orders-actions";
import { OrdersManager, type AdminOrder } from "./orders-manager";

export const metadata = { title: "Orders | ZED Furniture Admin" };
export const instant = false;

type Row = Record<string, unknown>;

export default async function OrdersPage() {
  await requireAdmin();
  const sb = createAdminServiceClient();

  const { data, error } = await sb
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_email, customer_phone, delivery_city, delivery_address, notes, status, subtotal_etb, item_count, created_at, order_items(id, product_name, product_slug, sku, finish_color, unit_price_etb, quantity, line_total_etb)",
    )
    .order("created_at", { ascending: false });

  const migrationError =
    error?.code === "PGRST205" || error?.code === "42P01"
      ? "Run the SQL migration `supabase/migrations/20270101143000_create_orders.sql` in your Supabase SQL Editor to enable Orders."
      : error
        ? error.message
        : null;

  const orders: AdminOrder[] = ((data as unknown as Row[] | null) ?? []).map(
    (row) => ({
      id: String(row.id),
      orderNumber: String(row.order_number),
      customerName: String(row.customer_name),
      customerEmail: String(row.customer_email),
      customerPhone: String(row.customer_phone),
      deliveryCity: String(row.delivery_city),
      deliveryAddress: String(row.delivery_address),
      notes: String(row.notes ?? ""),
      status: String(row.status) as OrderStatus,
      subtotalEtb: Number(row.subtotal_etb),
      itemCount: Number(row.item_count),
      createdAt: String(row.created_at),
      items: ((row.order_items as Row[] | null) ?? []).map((item) => ({
        id: String(item.id),
        productName: String(item.product_name),
        productSlug: String(item.product_slug),
        sku: String(item.sku),
        finishColor: String(item.finish_color),
        unitPriceEtb: Number(item.unit_price_etb),
        quantity: Number(item.quantity),
        lineTotalEtb: Number(item.line_total_etb),
      })),
    }),
  );

  return (
    <section aria-labelledby="orders-title">
      <header className={ui.pageHeader}>
        <div>
          <p className={ui.eyebrow}>Sales</p>
          <h1 className={ui.title} id="orders-title">
            Orders
          </h1>
          <p className={ui.subtitle}>
            Review customer order requests, inspect delivery details, and update
            fulfillment status.
          </p>
        </div>
      </header>

      {migrationError ? (
        <div className={ui.alertBanner} role="alert">
          <p className={ui.alertTitle}>One-time database setup needed</p>
          <p style={{ margin: 0 }}>{migrationError}</p>
        </div>
      ) : null}

      <OrdersManager orders={orders} />
    </section>
  );
}
