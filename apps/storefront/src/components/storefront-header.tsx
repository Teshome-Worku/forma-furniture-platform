import Link from "next/link";
import { FormaWordmark } from "@forma/ui";
import { HeaderActions } from "./header-actions";
import { MobileHeaderMenu } from "./mobile-header-menu";
import styles from "./storefront-header.module.css";

const navigation = [
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "3D Experience", href: "/3d-experience" },
  { label: "About", href: "/#brand-story-title" },
];

export function StorefrontHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.wordmark} aria-label="FORMA home">
          <FormaWordmark />
        </Link>

        <nav className={styles.desktopNavigation} aria-label="Main navigation">
          <ul className={styles.desktopLinks}>
            {navigation.map(({ label, href }) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <HeaderActions />
          <MobileHeaderMenu items={navigation} />
        </div>
      </div>
    </header>
  );
}
