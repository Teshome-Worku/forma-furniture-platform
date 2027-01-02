import Link from "next/link";
import { FormaWordmark } from "@forma/ui";
import { CopyrightYear } from "./copyright-year";
import { NewsletterForm } from "./newsletter-form";
import styles from "./storefront-footer.module.css";

type FooterLinkItem = {
  label: string;
  href?: string;
};

type FooterColumn = {
  heading: string;
  links: FooterLinkItem[];
};

const footerColumns: FooterColumn[] = [
  {
    heading: "Explore",
    links: [
      { label: "Shop", href: "/shop" },
      { label: "Collections", href: "/collections" },
      { label: "3D Experience", href: "/3d-experience" },
    ],
  },
  {
    heading: "About",
    links: [
      { label: "Our Philosophy", href: "/about#philosophy" },
      { label: "About ZED Furniture", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Information",
    links: [
      { label: "Track Order", href: "/orders/track" },
      { label: "Shipping & Delivery" },
      { label: "Returns" },
      { label: "Privacy Policy" },
    ],
  },
];

export function StorefrontFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link href="/" className={styles.wordmark} aria-label="ZED Furniture home">
              <FormaWordmark />
            </Link>
            <p className={styles.brandDescription}>
              Thoughtfully selected furniture and objects for considered living.
            </p>
          </div>

          <nav className={styles.navigation} aria-label="Footer navigation">
            {footerColumns.map((column) => (
              <div className={styles.navColumn} key={column.heading}>
                <h2 className={styles.columnHeading}>{column.heading}</h2>
                <ul className={styles.linkList}>
                  {column.links.map((item) => (
                    <li key={item.label}>
                      {item.href ? (
                        <Link className={styles.link} href={item.href}>
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          className={styles.placeholderLink}
                          aria-disabled="true"
                        >
                          {item.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className={styles.newsletter}>
            <h2 className={styles.newsletterHeading}>Stay in the know.</h2>
            <p className={styles.newsletterDescription}>
              Discover new pieces, thoughtful spaces, and stories from ZED Furniture.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>
            &copy; <CopyrightYear /> ZED Furniture. All rights reserved.
          </p>
          <p className={styles.statement}>Designed for considered living</p>
        </div>
      </div>
    </footer>
  );
}
