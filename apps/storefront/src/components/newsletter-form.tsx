"use client";

import { useState, type FormEvent } from "react";
import styles from "./storefront-footer.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setFeedback("Please enter a valid email address.");
      return;
    }

    setFeedback(
      "Newsletter registration is not yet available. Thank you for your interest in FORMA.",
    );
  }

  return (
    <form
      className={styles.newsletterFormWrapper}
      aria-label="Newsletter signup"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className={styles.newsletterForm}>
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
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (feedback) setFeedback(null);
          }}
        />
        <button className={styles.newsletterButton} type="submit">
          Subscribe
        </button>
      </div>
      {feedback ? (
        <p className={styles.newsletterFeedback} role="status" aria-live="polite">
          {feedback}
        </p>
      ) : null}
    </form>
  );
}
