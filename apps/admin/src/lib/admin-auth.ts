import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getAdminIdentity() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError || !membership) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = typeof meta.full_name === "string" ? meta.full_name : "";
  const avatarUrl = typeof meta.avatar_url === "string" ? meta.avatar_url : null;
  const phone = typeof meta.phone === "string" ? meta.phone : "";
  const jobTitle = typeof meta.job_title === "string" ? meta.job_title : "";
  return {
    id: user.id,
    email: user.email ?? "Administrator",
    fullName,
    avatarUrl,
    phone,
    jobTitle,
  };
}

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/sign-in");

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (membershipError || !membership) redirect("/unauthorized");
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = typeof meta.full_name === "string" ? meta.full_name : "";
  const avatarUrl = typeof meta.avatar_url === "string" ? meta.avatar_url : null;
  const phone = typeof meta.phone === "string" ? meta.phone : "";
  const jobTitle = typeof meta.job_title === "string" ? meta.job_title : "";
  return {
    id: user.id,
    email: user.email ?? "Administrator",
    fullName,
    avatarUrl,
    phone,
    jobTitle,
  };
}
