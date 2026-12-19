"use client";

import styles from "./storefront-footer.module.css";

export function NewsletterForm() {
  return (
    <form
      className={styles.newsletterForm}
      aria-label="Newsletter signup"
      onSubmit={(event) => event.preventDefault()}
    >
      <label className={styles.visuallyHidden} htmlFor="footer-newsletter-email">
        Email address
      </label>
      <input
        id="footer-newsletter-email"
        className={styles.newsletterInput}
        type="email"
        name="email"
        autoComplete="email"
        placeholder="Email address"
      />
      <button className={styles.newsletterButton} type="submit">
        Subscribe
      </button>
    </form>
  );
}
