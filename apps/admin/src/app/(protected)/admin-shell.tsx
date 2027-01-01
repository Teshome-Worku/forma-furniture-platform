"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { FormaWordmark } from "@forma/ui";
import { AdminProfileMenu } from "./admin-profile-menu";
import { AdminSidebarNav } from "./admin-sidebar-nav";
import styles from "./admin-shell.module.css";

interface AdminShellProps {
  firstName: string;
  fullName: string;
  email: string;
  jobTitle: string;
  avatarUrl: string | null;
  children: ReactNode;
}

export function AdminShell({
  firstName,
  fullName,
  email,
  jobTitle,
  avatarUrl,
  children,
}: AdminShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close on Escape and prevent background scrolling when drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <div className={styles.shell}>
      {drawerOpen ? (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`${styles.sidebar} ${drawerOpen ? styles.sidebarOpen : ""}`}
        aria-label="Admin navigation"
      >
        <div className={styles.sidebarTop}>
          <Link
            className={styles.brand}
            href="/dashboard"
            onClick={() => setDrawerOpen(false)}
          >
            <FormaWordmark />
          </Link>
          <button
            type="button"
            className={styles.drawerClose}
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <p className={styles.navLabel}>Workspace</p>
        <AdminSidebarNav onNavigate={() => setDrawerOpen(false)} />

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
          <div className={styles.headerLeft}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            <div className={styles.headerGreeting}>
              <p className={styles.headerLabel}>Admin workspace</p>
              <p className={styles.welcomeText}>
                Welcome back, <span className={styles.welcomeName}>{firstName}</span>
              </p>
            </div>
          </div>

          <AdminProfileMenu
            fullName={fullName}
            email={email}
            jobTitle={jobTitle}
            avatarUrl={avatarUrl}
          />
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
