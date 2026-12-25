import Link from "next/link";
import type { ReactNode } from "react";
import { FormaWordmark } from "@forma/ui";
import { signOutAction } from "@/app/auth-actions";
import { requireAdmin } from "@/lib/admin-auth";
import styles from "./admin-shell.module.css";

export const instant = false;

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="Admin navigation">
        <Link className={styles.brand} href="/dashboard"><FormaWordmark /></Link>
        <p className={styles.navLabel}>Workspace</p>
        <nav className={styles.nav}>
          <Link className={styles.navLink} href="/dashboard" aria-current="page">Overview</Link>
        </nav>
        <p className={styles.sidebarFoot}>FORMA · ADMIN</p>
      </aside>
      <div className={styles.mainColumn}>
        <header className={styles.header}>
          <div><p className={styles.headerLabel}>Admin workspace</p><p className={styles.email}>{admin.email}</p></div>
          <form action={signOutAction}><button className={styles.signOut} type="submit">Sign out</button></form>
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
