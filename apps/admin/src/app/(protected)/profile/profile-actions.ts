"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ProfileActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
};

export async function updateProfileDetailsAction(input: {
  fullName: string;
  phone: string;
  jobTitle: string;
}): Promise<ProfileActionResult> {
  const admin = await requireAdmin();
  const cleanName = input.fullName.trim();
  const cleanPhone = input.phone.trim();
  const cleanJobTitle = input.jobTitle.trim();

  if (cleanName.length < 2) {
    return { ok: false, error: "Display name must be at least 2 characters." };
  }
  if (cleanName.length > 80) {
    return { ok: false, error: "Display name must be 80 characters or fewer." };
  }
  if (cleanPhone && !/^[+\d][\d\s().-]{5,22}$/.test(cleanPhone)) {
    return {
      ok: false,
      error: "Enter a valid phone number (e.g. +251 911 234 567).",
    };
  }
  if (cleanJobTitle.length > 60) {
    return { ok: false, error: "Role or title must be 60 characters or fewer." };
  }

  const service = createAdminServiceClient();
  const { data: existing, error: fetchError } = await service.auth.admin.getUserById(
    admin.id,
  );
  if (fetchError || !existing.user) {
    return { ok: false, error: "Unable to load your account details." };
  }

  const { error } = await service.auth.admin.updateUserById(admin.id, {
    user_metadata: {
      ...existing.user.user_metadata,
      full_name: cleanName,
      phone: cleanPhone,
      job_title: cleanJobTitle,
    },
  });

  if (error) {
    return { ok: false, error: error.message || "Could not update profile details." };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile details updated." };
}

export async function updateProfileAvatarAction(
  avatarUrl: string | null,
): Promise<ProfileActionResult> {
  const admin = await requireAdmin();

  if (avatarUrl !== null) {
    const cleanUrl = avatarUrl.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      return { ok: false, error: "Invalid profile picture URL." };
    }
  }

  const service = createAdminServiceClient();
  const { data: existing, error: fetchError } = await service.auth.admin.getUserById(
    admin.id,
  );
  if (fetchError || !existing.user) {
    return { ok: false, error: "Unable to load your account details." };
  }

  const previousUrl =
    typeof existing.user.user_metadata?.avatar_url === "string"
      ? existing.user.user_metadata.avatar_url
      : null;

  const nextMetadata = { ...existing.user.user_metadata };
  if (avatarUrl) {
    nextMetadata.avatar_url = avatarUrl.trim();
  } else {
    delete nextMetadata.avatar_url;
  }

  const { error } = await service.auth.admin.updateUserById(admin.id, {
    user_metadata: nextMetadata,
  });

  if (error) {
    return { ok: false, error: error.message || "Could not update profile picture." };
  }

  // Best-effort cleanup of the previous avatar file in Supabase Storage.
  if (previousUrl && previousUrl !== avatarUrl) {
    const marker = "/storage/v1/object/public/catalog-images/";
    const markerIdx = previousUrl.indexOf(marker);
    if (markerIdx !== -1) {
      const storagePath = previousUrl.slice(markerIdx + marker.length).split("?")[0];
      if (storagePath.startsWith("avatars/")) {
        await service.storage.from("catalog-images").remove([storagePath]);
      }
    }
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
  return {
    ok: true,
    message: avatarUrl ? "Profile picture updated." : "Profile picture removed.",
  };
}

export async function changePasswordAction(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ProfileActionResult> {
  const admin = await requireAdmin();
  const currentPassword = input.currentPassword;
  const newPassword = input.newPassword;
  const confirmPassword = input.confirmPassword;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { ok: false, error: "Complete all password fields." };
  }
  if (newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: "New password and confirmation do not match." };
  }
  if (newPassword === currentPassword) {
    return { ok: false, error: "New password must be different from your current password." };
  }

  // Verify the current password before allowing a password change.
  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: admin.email,
    password: currentPassword,
  });

  if (verifyError) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const service = createAdminServiceClient();
  const { error: updateError } = await service.auth.admin.updateUserById(admin.id, {
    password: newPassword,
  });

  if (updateError) {
    return { ok: false, error: updateError.message || "Could not update password." };
  }

  return { ok: true, message: "Password changed successfully." };
}

export async function requestEmailChangeAction(input: {
  newEmail: string;
  currentPassword: string;
}): Promise<ProfileActionResult> {
  const admin = await requireAdmin();
  const newEmail = input.newEmail.trim().toLowerCase();
  const currentPassword = input.currentPassword;

  if (!newEmail || !currentPassword) {
    return { ok: false, error: "Enter both your new email address and current password." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (newEmail === admin.email.trim().toLowerCase()) {
    return { ok: false, error: "New email address must be different from your current email." };
  }

  // Re-authenticate with the current password before initiating an email change.
  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: admin.email,
    password: currentPassword,
  });

  if (verifyError) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  const emailRedirectTo = host
    ? `${proto}://${host}/auth/callback?next=/profile`
    : undefined;

  const { error: updateError } = await supabase.auth.updateUser(
    { email: newEmail },
    emailRedirectTo ? { emailRedirectTo } : undefined,
  );

  if (updateError) {
    return {
      ok: false,
      error: updateError.message || "Could not start the email change request.",
    };
  }

  revalidatePath("/profile");
  return {
    ok: true,
    message:
      "Verification email sent. Check your inbox (and your current email inbox if double confirmation is enabled in Supabase) to confirm the change.",
  };
}

export async function signOutOtherDevicesAction(): Promise<ProfileActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({ scope: "others" });
  if (error) {
    return {
      ok: false,
      error: error.message || "Could not sign out other devices.",
    };
  }

  revalidatePath("/profile");
  return {
    ok: true,
    message: "All other signed-in devices have been signed out. This session remains active.",
  };
}

export async function signOutAllDevicesAction(): Promise<ProfileActionResult> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({ scope: "global" });
  if (error) {
    return {
      ok: false,
      error: error.message || "Could not sign out all devices.",
    };
  }

  return { ok: true, message: "Signed out of all devices." };
}
