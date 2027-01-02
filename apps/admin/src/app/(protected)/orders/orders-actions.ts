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

const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["In Delivery", "Cancelled"],
  "In Delivery": ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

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
  const { data: existing, error: fetchError } = await sb
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .maybeSingle();

  if (fetchError || !existing) {
    return { ok: false, error: "Order not found." };
  }

  const currentStatus = String(existing.status) as OrderStatus;
  if (currentStatus === status) {
    return { ok: true, message: `Order is already ${status}.` };
  }

  const allowedNext = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  if (!allowedNext.includes(status)) {
    return {
      ok: false,
      error:
        allowedNext.length === 0
          ? `${currentStatus} orders are final and cannot be changed.`
          : `Cannot change order status from ${currentStatus} to ${status}.`,
    };
  }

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
