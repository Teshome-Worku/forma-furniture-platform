import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminShell } from "./admin-shell";

export const instant = false;

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const firstName =
    admin.fullName.trim().split(/\s+/)[0] ||
    admin.email.split("@")[0] ||
    "Admin";

  return (
    <AdminShell
      firstName={firstName}
      fullName={admin.fullName}
      email={admin.email}
      jobTitle={admin.jobTitle}
      avatarUrl={admin.avatarUrl}
    >
      {children}
    </AdminShell>
  );
}
