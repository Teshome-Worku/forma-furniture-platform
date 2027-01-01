"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "In Delivery"
  | "Completed"
  | "Cancelled";

const ALLOWED_STATUSES: ReadonlySet<string> = new Set<OrderStatus>([
  "Pending",
  "Confirmed",
  "In Delivery",
  "Completed",
  "Cancelled",
]);

export type OrderActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
): Promise<OrderActionResult> {
  await requireAdmin();
  if (!orderId || !ALLOWED_STATUSES.has(status)) {
    return { ok: false, error: "Invalid order status update." };
  }

  const sb = createAdminServiceClient();
  const { error } = await sb
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    return { ok: false, error: error.message || "Could not update order status." };
  }

  revalidatePath("/orders");
  revalidatePath("/dashboard");
  return { ok: true, message: `Order updated to ${status}.` };
}

export async function deleteOrderAction(
  orderId: string,
): Promise<OrderActionResult> {
  await requireAdmin();
  if (!orderId) {
    return { ok: false, error: "Invalid order ID." };
  }

  const sb = createAdminServiceClient();
  const { error } = await sb.from("orders").delete().eq("id", orderId);

  if (error) {
    return { ok: false, error: error.message || "Could not delete order." };
  }

  revalidatePath("/orders");
  revalidatePath("/dashboard");
  return { ok: true, message: "Order deleted." };
}
