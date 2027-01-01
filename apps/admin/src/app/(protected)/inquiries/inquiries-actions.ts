"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";

export type InquiryStatus = "New" | "Replied" | "Archived";

const ALLOWED_STATUSES: ReadonlySet<string> = new Set<InquiryStatus>([
  "New",
  "Replied",
  "Archived",
]);

export type InquiryActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};

export async function updateInquiryStatusAction(
  id: string,
  status: InquiryStatus,
): Promise<InquiryActionResult> {
  await requireAdmin();
  if (!id || !ALLOWED_STATUSES.has(status)) {
    return { ok: false, error: "Invalid inquiry status update." };
  }

  const sb = createAdminServiceClient();
  const { error } = await sb
    .from("contact_inquiries")
    .update({ status })
    .eq("id", id);

  if (error) {
    return { ok: false, error: error.message || "Could not update inquiry." };
  }

  revalidatePath("/inquiries");
  return { ok: true, message: `Inquiry marked as ${status}.` };
}

export async function deleteInquiryAction(
  id: string,
): Promise<InquiryActionResult> {
  await requireAdmin();
  if (!id) return { ok: false, error: "Invalid inquiry ID." };

  const sb = createAdminServiceClient();
  const { error } = await sb.from("contact_inquiries").delete().eq("id", id);

  if (error) {
    return { ok: false, error: error.message || "Could not delete inquiry." };
  }

  revalidatePath("/inquiries");
  return { ok: true, message: "Inquiry deleted." };
}
