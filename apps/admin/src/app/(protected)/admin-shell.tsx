"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { FormaMark, FormaWordmark } from "@forma/ui";
import { getStorefrontUrl } from "@/lib/catalog-types";
import { AdminNotifications } from "./admin-notifications";
import { AdminProfileMenu } from "./admin-profile-menu";
import { AdminSidebarNav } from "./admin-sidebar-nav";
import styles from "./admin-shell.module.css";

const SIDEBAR_STORAGE_KEY = "forma_admin_sidebar_collapsed";
const sidebarListeners = new Set<() => void>();

function subscribeSidebar(callback: () => void) {
  sidebarListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === SIDEBAR_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    sidebarListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function setSidebarCollapsed(next: boolean) {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Ignore storage quota/access errors
  }
  sidebarListeners.forEach((listener) => listener());
}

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
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    () => false,
  );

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
        className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ""} ${drawerOpen ? styles.sidebarOpen : ""}`}
        aria-label="Admin navigation"
      >
        <div className={styles.sidebarTop}>
          <Link
            className={`${styles.brand} ${collapsed ? styles.brandCollapsed : ""}`}
            href="/dashboard"
            aria-label="ZED Furniture Admin home"
            onClick={() => setDrawerOpen(false)}
          >
            <span className={styles.brandFull}>
              <FormaWordmark />
            </span>
            <span className={styles.brandMark} aria-hidden="true">
              <FormaMark style={{ width: "1.95rem", height: "1.95rem", display: "block" }} />
            </span>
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

        <p className={`${styles.navLabel} ${collapsed ? styles.navTextHidden : ""}`}>
          Workspace
        </p>
        <AdminSidebarNav
          collapsed={collapsed}
          onNavigate={() => setDrawerOpen(false)}
        />

        <div className={`${styles.sidebarFooter} ${collapsed ? styles.sidebarFooterCollapsed : ""}`}>
          <a
            className={styles.storefrontLink}
            href={getStorefrontUrl()}
            target="_blank"
            rel="noreferrer"
            title="View storefront"
            aria-label="View storefront"
          >
            <span className={styles.footerLabel}>View storefront</span> ↗
          </a>
          <p className={`${styles.sidebarFoot} ${collapsed ? styles.navTextHidden : ""}`}>
            ZED Furniture · ADMIN
          </p>
        </div>

        <button
          type="button"
          className={styles.collapseButton}
          onClick={() => setSidebarCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-pressed={collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg
            className={`${styles.collapseChevron} ${collapsed ? styles.collapseChevronFlipped : ""}`}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path d="M10 3.5L5.5 8 10 12.5" />
          </svg>
        </button>
      </aside>

      <div
        className={`${styles.mainColumn} ${collapsed ? styles.mainColumnCollapsed : ""}`}
      >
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

          <div className={styles.headerRight}>
            <AdminNotifications />
            <AdminProfileMenu
              fullName={fullName}
              email={email}
              jobTitle={jobTitle}
              avatarUrl={avatarUrl}
            />
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
