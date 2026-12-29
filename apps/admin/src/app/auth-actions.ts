"use server";

import { redirect } from "next/navigation";
import { getAdminIdentity } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { error: string } | null;

export async function signInAction(_: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { error: "Supabase is not configured. Check apps/admin/.env.local." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        error: "Your administrator email is not confirmed yet. Run `npm run seed:admin` and try again.",
      };
    }
    return { error: "Sign-in failed. Check your email and password and try again." };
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
