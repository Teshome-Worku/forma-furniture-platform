import Link from "next/link";
import type { ReactNode } from "react";
import { FormaWordmark } from "@forma/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminProfileMenu } from "./admin-profile-menu";
import { AdminSidebarNav } from "./admin-sidebar-nav";
import styles from "./admin-shell.module.css";

export const instant = false;

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const firstName =
    admin.fullName.trim().split(/\s+/)[0] ||
    admin.email.split("@")[0] ||
    "Admin";

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="Admin navigation">
        <Link className={styles.brand} href="/dashboard">
          <FormaWordmark />
        </Link>
        <p className={styles.navLabel}>Workspace</p>
        <AdminSidebarNav />
        <div className={styles.sidebarFooter}>
          <a
            className={styles.storefrontLink}
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
          >
            View storefront ↗
          </a>
          <p className={styles.sidebarFoot}>FORMA · ADMIN</p>
        </div>
      </aside>
      <div className={styles.mainColumn}>
        <header className={styles.header}>
          <div className={styles.headerGreeting}>
            <p className={styles.headerLabel}>Admin workspace</p>
            <p className={styles.welcomeText}>
              Welcome back, <span className={styles.welcomeName}>{firstName}</span>
            </p>
          </div>
          <AdminProfileMenu
            fullName={admin.fullName}
            email={admin.email}
            jobTitle={admin.jobTitle}
            avatarUrl={admin.avatarUrl}
          />
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
