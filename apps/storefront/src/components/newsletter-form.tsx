"use client";

import { useState, type FormEvent } from "react";
import styles from "./storefront-footer.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FeedbackState = {
  type: "success" | "error";
  text: string;
} | null;

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setFeedback({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setFeedback({
          type: "error",
          text:
            payload.error ||
            "Could not subscribe right now. Please try again later.",
        });
        return;
      }

      setEmail("");
      setFeedback({
        type: "success",
        text: payload.message || "Thank you for subscribing to FORMA updates.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className={styles.newsletterFormWrapper}
      aria-label="Newsletter signup"
      noValidate
      onSubmit={(event) => void handleSubmit(event)}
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
          disabled={submitting}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (feedback) setFeedback(null);
          }}
        />
        <button
          className={styles.newsletterButton}
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Saving…" : "Subscribe"}
        </button>
      </div>
      {feedback ? (
        <p
          className={`${styles.newsletterFeedback} ${
            feedback.type === "error"
              ? styles.newsletterFeedbackError
              : styles.newsletterFeedbackSuccess
          }`}
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {feedback.text}
        </p>
      ) : null}
    </form>
  );
}
