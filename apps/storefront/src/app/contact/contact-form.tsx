"use client";

import { useState, type FormEvent } from "react";
import { ToastMessage } from "@/components/toast-message";
import styles from "./contact.module.css";

const TOPICS = [
  "General Inquiry",
  "Custom Order",
  "Showroom Visit",
  "Trade & Interior Design",
  "Delivery & Support",
] as const;

type ContactFormProps = {
  initialTopic?: string;
  initialMessage?: string;
};

export function ContactForm({
  initialTopic = "General Inquiry",
  initialMessage = "",
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<string>(
    TOPICS.includes(initialTopic as (typeof TOPICS)[number])
      ? initialTopic
      : "General Inquiry",
  );
  const [message, setMessage] = useState(initialMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, topic, message }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setError(payload.error || "Could not send your message. Please try again.");
        return;
      }

      setSuccess(
        payload.message ||
          "Thank you for reaching out. Our studio team will reply shortly.",
      );
      setName("");
      setEmail("");
      setPhone("");
      setTopic("General Inquiry");
      setMessage("");
    } catch {
      setError("Network error while sending your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {success ? (
        <ToastMessage
          type="ok"
          text={success}
          onDismiss={() => setSuccess(null)}
        />
      ) : null}

      <div className={styles.fieldGrid}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-name">
            Full name *
          </label>
          <input
            id="contact-name"
            className={styles.input}
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-email">
            Email address *
          </label>
          <input
            id="contact-email"
            className={styles.input}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
      </div>

      <div className={styles.fieldGrid}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-phone">
            Phone number (optional)
          </label>
          <input
            id="contact-phone"
            className={styles.input}
            type="tel"
            autoComplete="tel"
            placeholder="+251 911 000 000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-topic">
            Subject
          </label>
          <select
            id="contact-topic"
            className={styles.select}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="contact-message">
          Message *
        </label>
        <textarea
          id="contact-message"
          className={styles.textarea}
          placeholder="Tell us about the piece, dimensions, finish, or project you have in mind…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
        />
      </div>

      {error ? (
        <ToastMessage
          type="err"
          text={error}
          onDismiss={() => setError(null)}
        />
      ) : null}

      <button type="submit" className={styles.submitBtn} disabled={submitting}>
        {submitting ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
