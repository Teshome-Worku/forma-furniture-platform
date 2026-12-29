"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ProfileActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
};

export async function updateProfileNameAction(
  fullName: string,
): Promise<ProfileActionResult> {
  const admin = await requireAdmin();
  const cleanName = fullName.trim();

  if (cleanName.length < 2) {
    return { ok: false, error: "Display name must be at least 2 characters." };
  }
  if (cleanName.length > 80) {
    return { ok: false, error: "Display name must be 80 characters or fewer." };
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
    },
  });

  if (error) {
    return { ok: false, error: error.message || "Could not update display name." };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
  return { ok: true, message: "Display name updated." };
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
