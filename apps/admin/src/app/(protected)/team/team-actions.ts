"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminServiceClient } from "@/lib/supabase/admin";

export type TeamActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
};

async function findAuthUserByEmail(
  service: ReturnType<typeof createAdminServiceClient>,
  targetEmail: string,
) {
  const normalized = targetEmail.trim().toLowerCase();
  for (let page = 1; ; page += 1) {
    const { data, error } = await service.auth.admin.listUsers({
      page,
      perPage: 1000,
    });
    if (error) {
      throw new Error("Could not inspect existing Supabase Auth accounts.");
    }
    const found = data.users.find(
      (candidate) => candidate.email?.toLowerCase() === normalized,
    );
    if (found) return found;
    if (data.users.length < 1000) return null;
  }
}

export async function addAdminMemberAction(input: {
  email: string;
  fullName: string;
  jobTitle: string;
  mode: "invite" | "password";
  tempPassword?: string;
}): Promise<TeamActionResult> {
  const currentAdmin = await requireAdmin();
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const jobTitle = input.jobTitle.trim();
  const tempPassword = input.tempPassword ?? "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (fullName.length < 2 || fullName.length > 80) {
    return {
      ok: false,
      error: "Display name must be between 2 and 80 characters.",
    };
  }
  if (jobTitle.length > 60) {
    return { ok: false, error: "Role or title must be 60 characters or fewer." };
  }
  if (input.mode === "password" && tempPassword.length < 8) {
    return {
      ok: false,
      error: "Temporary password must be at least 8 characters.",
    };
  }

  const service = createAdminServiceClient();

  try {
    let targetUser = await findAuthUserByEmail(service, email);
    let outcomeNote = "";

    if (targetUser) {
      const { data: existingMembership } = await service
        .from("admin_users")
        .select("user_id")
        .eq("user_id", targetUser.id)
        .maybeSingle();

      if (existingMembership) {
        return {
          ok: false,
          error: "This email address already has administrator access.",
        };
      }

      const { data: updated, error: updateErr } =
        await service.auth.admin.updateUserById(targetUser.id, {
          user_metadata: {
            ...targetUser.user_metadata,
            full_name: fullName,
            ...(jobTitle ? { job_title: jobTitle } : {}),
          },
        });
      if (!updateErr && updated.user) {
        targetUser = updated.user;
      }
      outcomeNote = "Existing account granted administrator access.";
    } else if (input.mode === "password") {
      const { data: created, error: createErr } =
        await service.auth.admin.createUser({
          email,
          password: tempPassword,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            ...(jobTitle ? { job_title: jobTitle } : {}),
          },
        });
      if (createErr || !created.user) {
        return {
          ok: false,
          error: createErr?.message || "Could not create administrator account.",
        };
      }
      targetUser = created.user;
      outcomeNote =
        "Administrator account created. Share the temporary password securely so they can sign in and change it.";
    } else {
      const headerStore = await headers();
      const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
      const proto =
        headerStore.get("x-forwarded-proto") ||
        (host?.startsWith("localhost") ? "http" : "https");
      const redirectTo = host
        ? `${proto}://${host}/auth/callback?next=/dashboard`
        : undefined;

      const { data: invited, error: inviteErr } =
        await service.auth.admin.inviteUserByEmail(email, {
          data: {
            full_name: fullName,
            ...(jobTitle ? { job_title: jobTitle } : {}),
          },
          ...(redirectTo ? { redirectTo } : {}),
        });
      if (inviteErr || !invited.user) {
        return {
          ok: false,
          error: inviteErr?.message || "Could not send invitation email.",
        };
      }
      targetUser = invited.user;
      outcomeNote = `Invitation sent to ${email} and administrator access granted.`;
    }

    const { error: membershipErr } = await service.from("admin_users").upsert(
      { user_id: targetUser.id, created_by: currentAdmin.id },
      { onConflict: "user_id", ignoreDuplicates: true },
    );

    if (membershipErr) {
      return {
        ok: false,
        error:
          membershipErr.code === "42501"
            ? "Missing insert permission on public.admin_users for service_role."
            : membershipErr.message || "Could not assign administrator membership.",
      };
    }

    revalidatePath("/team");
    return { ok: true, message: outcomeNote };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not add administrator.",
    };
  }
}

export async function revokeAdminAccessAction(
  userId: string,
): Promise<TeamActionResult> {
  const currentAdmin = await requireAdmin();

  if (!userId) {
    return { ok: false, error: "Invalid administrator ID." };
  }
  if (userId === currentAdmin.id) {
    return {
      ok: false,
      error: "You cannot revoke your own administrator access.",
    };
  }

  const service = createAdminServiceClient();
  const { count, error: countErr } = await service
    .from("admin_users")
    .select("user_id", { count: "exact", head: true });

  if (countErr) {
    return {
      ok: false,
      error: countErr.message || "Could not verify remaining administrators.",
    };
  }
  if ((count ?? 0) <= 1) {
    return {
      ok: false,
      error: "At least one administrator must remain active.",
    };
  }

  const { error } = await service
    .from("admin_users")
    .delete()
    .eq("user_id", userId);

  if (error) {
    if (error.code === "42501") {
      return {
        ok: false,
        error:
          "Missing delete permission on public.admin_users. Run supabase/migrations/20270101083000_grant_admin_users_delete.sql in Supabase SQL Editor and try again.",
      };
    }
    return {
      ok: false,
      error: error.message || "Could not revoke administrator access.",
    };
  }

  revalidatePath("/team");
  return {
    ok: true,
    message:
      "Administrator access revoked. Their Auth account can no longer access the admin workspace.",
  };
}
