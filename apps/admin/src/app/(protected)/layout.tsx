import Link from "next/link";
import type { ReactNode } from "react";
import { FormaWordmark } from "@forma/ui";
import { signOutAction } from "@/app/auth-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminSidebarNav } from "./admin-sidebar-nav";
import styles from "./admin-shell.module.css";

export const instant = false;

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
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
          <div>
            <p className={styles.headerLabel}>Admin workspace</p>
            <Link className={styles.email} href="/profile" style={{ textDecoration: "none" }}>
              {admin.email}
            </Link>
          </div>
          <form action={signOutAction}>
            <button className={styles.signOut} type="submit">
              Sign out
            </button>
          </form>
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
