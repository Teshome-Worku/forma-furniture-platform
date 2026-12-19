import Link from "next/link";
import { FormaWordmark } from "@forma/ui";
import { HeaderActions } from "./header-actions";
import styles from "./storefront-header.module.css";

const navigation = [
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "3D Experience", href: "/#three-d-experience-title" },
  { label: "About", href: "/#brand-story-title" },
];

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

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  return (
    <ul className={mobile ? styles.mobileLinks : styles.desktopLinks}>
      {navigation.map(({ label, href }) => (
        <li key={href}>
          <Link href={href}>{label}</Link>
        </li>
      ))}
    </ul>
  );
}

export function StorefrontHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.wordmark} aria-label="FORMA home">
          <FormaWordmark />
        </Link>

        <nav className={styles.desktopNavigation} aria-label="Main navigation">
          <NavigationLinks />
        </nav>

        <div className={styles.actions}>
          <HeaderActions />

          <details className={styles.mobileMenu}>
            <summary className={styles.menuToggle}>
              <span className={styles.menuOpenIcon}><MenuIcon /></span>
              <span className={styles.menuCloseIcon}><MenuIcon close /></span>
              <span className={styles.visuallyHidden}>Menu</span>
            </summary>
            <nav className={styles.mobileNavigation} aria-label="Mobile navigation">
              <NavigationLinks mobile />
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
