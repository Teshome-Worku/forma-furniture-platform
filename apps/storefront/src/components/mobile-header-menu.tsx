"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isNavItemActive } from "./desktop-header-nav";
import styles from "./storefront-header.module.css";

type NavigationItem = {
  label: string;
  href: string;
};

type MobileHeaderMenuProps = {
  items: NavigationItem[];
};

function MenuIcon({ close = false }: { close?: boolean }) {
  return close ? (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}

export function MobileHeaderMenu({ items }: MobileHeaderMenuProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  const closeMenu = () => {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  };

  useEffect(() => {
    closeMenu();
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && detailsRef.current?.open) {
        closeMenu();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        detailsRef.current?.open &&
        event.target instanceof Node &&
        !detailsRef.current.contains(event.target)
      ) {
        closeMenu();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <details ref={detailsRef} className={styles.mobileMenu}>
      <summary className={styles.menuToggle}>
        <span className={styles.menuOpenIcon}>
          <MenuIcon />
        </span>
        <span className={styles.menuCloseIcon}>
          <MenuIcon close />
        </span>
        <span className={styles.visuallyHidden}>Menu</span>
      </summary>
      <nav className={styles.mobileNavigation} aria-label="Mobile navigation">
        <ul className={styles.mobileLinks}>
          {items.map(({ label, href }) => {
            const active = isNavItemActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={active ? styles.activeMobileLink : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={closeMenu}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </details>
  );
}
