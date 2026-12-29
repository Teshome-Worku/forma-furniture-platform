"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./storefront-header.module.css";

export type NavigationItem = {
  label: string;
  href: string;
};

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href.startsWith("/#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopHeaderNav({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();

  return (
    <nav className={styles.desktopNavigation} aria-label="Main navigation">
      <ul className={styles.desktopLinks}>
        {items.map(({ label, href }) => {
          const active = isNavItemActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={active ? styles.activeLink : undefined}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
