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
          <Link
            href="/profile"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.75rem",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            {admin.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={admin.avatarUrl}
                alt={admin.fullName || admin.email}
                style={{
                  width: "2.35rem",
                  height: "2.35rem",
                  borderRadius: "999px",
                  objectFit: "cover",
                  border: "1px solid var(--forma-border-subtle)",
                }}
              />
            ) : (
              <span
                aria-hidden="true"
                style={{
                  display: "grid",
                  width: "2.35rem",
                  height: "2.35rem",
                  placeItems: "center",
                  borderRadius: "999px",
                  background: "#dde8e1",
                  color: "#2b4233",
                  fontFamily: "var(--forma-font-editorial)",
                  fontSize: "0.95rem",
                  fontWeight: 600,
                }}
              >
                {(admin.fullName.trim() || admin.email.split("@")[0] || "A")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
            <div>
              <p className={styles.headerLabel}>
                {admin.fullName.trim() || "Admin workspace"}
                {admin.jobTitle.trim() ? ` · ${admin.jobTitle.trim()}` : ""}
              </p>
              <p className={styles.email}>{admin.email}</p>
            </div>
          </Link>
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
