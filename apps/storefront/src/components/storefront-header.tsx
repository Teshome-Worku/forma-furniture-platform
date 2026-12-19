import Link from "next/link";
import { FormaWordmark } from "@forma/ui";
import styles from "./storefront-header.module.css";

const navigation = [
  { label: "Shop", href: "/#featured-furniture-title" },
  { label: "Collections", href: "/#collections-title" },
  { label: "3D Experience", href: "/#three-d-experience-title" },
  { label: "About", href: "/#brand-story-title" },
];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 4.2 4.2" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.2 8.8c0 4.2-8.2 10-8.2 10s-8.2-5.8-8.2-10a4.2 4.2 0 0 1 8.2-1.3 4.2 4.2 0 0 1 8.2 1.3Z" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5.2 8.5h13.6l1 11H4.2l1-11Z" />
      <path d="M9 9V6.8a3 3 0 0 1 6 0V9" />
    </svg>
  );
}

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
          <button
            className={styles.iconButton}
            type="button"
            disabled
            aria-label="Search (coming soon)"
            title="Search is not yet available"
          >
            <SearchIcon />
          </button>
          <button
            className={styles.iconButton}
            type="button"
            disabled
            aria-label="Wishlist (coming soon)"
            title="Wishlist is not yet available"
          >
            <HeartIcon />
          </button>
          <button
            className={styles.iconButton}
            type="button"
            disabled
            aria-label="Shopping bag (coming soon)"
            title="Shopping bag is not yet available"
          >
            <BagIcon />
          </button>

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
