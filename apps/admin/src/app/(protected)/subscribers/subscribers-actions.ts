"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";

export type SubscriberActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
};

export async function deleteSubscriberAction(
  id: string,
): Promise<SubscriberActionResult> {
  await requireAdmin();
  if (!id) {
    return { ok: false, error: "Invalid subscriber ID." };
  }

  const service = createAdminServiceClient();
  const { error } = await service
    .from("newsletter_subscribers")
    .delete()
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error: error.message || "Could not remove subscriber.",
    };
  }

  revalidatePath("/subscribers");
  revalidatePath("/dashboard");
  return { ok: true, message: "Subscriber removed." };
}
