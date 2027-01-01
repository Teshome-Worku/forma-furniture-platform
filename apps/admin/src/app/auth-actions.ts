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

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal?.currentLevel !== "aal2") {
    redirect("/sign-in/verify-mfa");
  }

  redirect("/dashboard");
}

export async function verifyMfaAction(
  _: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const code = String(formData.get("code") ?? "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) {
    return { error: "Enter the 6-digit code from your authenticator app." };
  }

  const supabase = await createClient();
  const { data: factorsData, error: factorsError } =
    await supabase.auth.mfa.listFactors();

  if (factorsError) {
    return { error: factorsError.message || "Could not load authenticator factors." };
  }

  const verifiedTotp = factorsData.totp.find((factor) => factor.status === "verified");
  if (!verifiedTotp) {
    redirect("/dashboard");
  }

  const { data: challenge, error: challengeError } =
    await supabase.auth.mfa.challenge({ factorId: verifiedTotp.id });
  if (challengeError || !challenge) {
    return { error: challengeError?.message || "Could not start verification challenge." };
  }

  const { error: verifyError } = await supabase.auth.mfa.verify({
    factorId: verifiedTotp.id,
    challengeId: challenge.id,
    code,
  });

  if (verifyError) {
    return { error: "Invalid or expired code. Check your authenticator app and try again." };
  }

  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}
