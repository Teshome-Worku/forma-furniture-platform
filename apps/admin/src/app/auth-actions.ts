"use server";

import { redirect } from "next/navigation";
import { getAdminIdentity } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { error: string } | null;

export async function signInAction(_: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Sign-in failed. Check your details and try again." };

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
