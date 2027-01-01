"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin-shell.module.css";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: "grid" },
  { label: "Orders", href: "/orders", icon: "bag" },
  { label: "Products", href: "/products", icon: "box" },
  { label: "Collections", href: "/collections", icon: "layers" },
  { label: "Categories", href: "/categories", icon: "tag" },
  { label: "Subscribers", href: "/subscribers", icon: "mail" },
  { label: "Inquiries", href: "/inquiries", icon: "chat" },
  { label: "Team", href: "/team", icon: "users" },
  { label: "Profile", href: "/profile", icon: "user" },
] as const;

function NavIcon({ name }: { name: (typeof NAV_ITEMS)[number]["icon"] }) {
  switch (name) {
    case "grid":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="5.5" height="5.5" rx="1" />
          <rect x="11.5" y="3" width="5.5" height="5.5" rx="1" />
          <rect x="3" y="11.5" width="5.5" height="5.5" rx="1" />
          <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1" />
        </svg>
      );
    case "bag":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M4.25 6.5h11.5l-1 10.25H5.25L4.25 6.5Z" />
          <path d="M7.25 6.5V5.25a2.75 2.75 0 0 1 5.5 0V6.5" />
        </svg>
      );
    case "box":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 2.5 3.5 6v8L10 17.5 16.5 14V6L10 2.5Z" />
          <path d="M3.5 6 10 9.5 16.5 6M10 9.5v8" />
        </svg>
      );
    case "layers":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 3 2.5 7 10 11l7.5-4L10 3Z" />
          <path d="M2.5 11 10 15l7.5-4" />
        </svg>
      );
    case "tag":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M3.5 10.5V4.5a1 1 0 0 1 1-1h6l6 6-7 7-6-6Z" />
          <circle cx="7.25" cy="7.25" r="1" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="2.75" y="4.5" width="14.5" height="11" rx="1.5" />
          <path d="m3.5 5.5 6.5 5 6.5-5" />
        </svg>
      );
    case "chat":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M3.5 5.25A1.75 1.75 0 0 1 5.25 3.5h9.5a1.75 1.75 0 0 1 1.75 1.75v6.5a1.75 1.75 0 0 1-1.75 1.75H8l-4.5 3V5.25Z" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="7.5" cy="7" r="2.6" />
          <path d="M2.75 16c.65-2.5 2.5-3.85 4.75-3.85S11.6 13.5 12.25 16" />
          <circle cx="13.7" cy="7.6" r="2" />
          <path d="M13.5 12.2c1.8.15 3.25 1.35 3.75 3.3" />
        </svg>
      );
    case "user":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="6.75" r="3" />
          <path d="M4 16.5c.8-2.9 3.1-4.5 6-4.5s5.2 1.6 6 4.5" />
        </svg>
      );
  }
}

export function AdminSidebarNav({
  onNavigate,
  collapsed = false,
}: {
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Workspace sections">
      {NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""} ${collapsed ? styles.navLinkCollapsed : ""}`}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
            title={collapsed ? item.label : undefined}
            onClick={onNavigate}
          >
            <NavIcon name={item.icon} />
            <span className={collapsed ? styles.navTextHidden : undefined}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
