"use server";

import { redirect } from "next/navigation";
import { getAdminIdentity } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { error: string } | null;

export async function signInAction(_: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "").trim();
  if (!email || !password) return { error: "Enter your email and password." };

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { error: "Supabase is not configured. Check apps/admin/.env.local." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.error(
      "[admin sign-in] Supabase auth error:",
      error.status ?? "unknown",
      error.code ?? error.name,
      `(submitted email len=${email.length}, password len=${password.length})`,
    );
    if (error.code === "email_not_confirmed") {
      return {
        error: "Your administrator email is not confirmed yet. Run `npm run seed:admin` and try again.",
      };
    }
    if (error.code === "invalid_credentials") {
      return {
        error: `Invalid email or password (received ${email.length} chars for email, ${password.length} chars for password). Verify against FORMA_ADMIN_EMAIL and FORMA_ADMIN_PASSWORD in apps/admin/.env.local.`,
      };
    }
    return { error: "Sign-in failed. Check your connection and credentials, then try again." };
  }

  const identity = await getAdminIdentity();
  if (!identity) {
    await supabase.auth.signOut();
    redirect("/unauthorized");
  }
  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}
