import type { Metadata } from "next";
import { ContactForm } from "./contact-form";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact | ZED Furniture",
  description:
    "Reach out to ZED Furniture for custom furniture orders, finish samples, showroom inquiries, and trade projects.",
};

export const instant = false;

export default function ContactPage() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Get in touch</p>
        <h1 className={styles.heading}>Contact ZED Furniture</h1>
        <p className={styles.subtitle}>
          Questions about a piece, custom finishes, dimensions, or interior
          projects? Send us a message and our studio team will respond directly.
        </p>
      </header>

      <div className={styles.layout}>
        <aside className={styles.infoCard} aria-label="How we can help">
          <div className={styles.infoBlock}>
            <h2>Considered guidance</h2>
            <p>
              Whether you are selecting a single lounge chair or furnishing a
              complete living space, we are glad to advise on proportions,
              upholstery, and timber finishes.
            </p>
          </div>

          <div className={styles.infoBlock}>
            <h2>Common inquiries</h2>
            <ul className={styles.topicList}>
              <li>
                <span className={styles.topicDot} aria-hidden="true" />
                Made-to-order &amp; custom dimensions
              </li>
              <li>
                <span className={styles.topicDot} aria-hidden="true" />
                Timber, stone &amp; bouclé finish guidance
              </li>
              <li>
                <span className={styles.topicDot} aria-hidden="true" />
                On-request piece lead times
              </li>
              <li>
                <span className={styles.topicDot} aria-hidden="true" />
                Architect &amp; interior design trade requests
              </li>
            </ul>
          </div>

          <div className={styles.infoBlock}>
            <h2>Response time</h2>
            <p>
              Inquiries sent through this form are saved directly to our studio
              workspace for review and follow-up.
            </p>
          </div>
        </aside>

        <section className={styles.formCard} aria-labelledby="inquiry-form-title">
          <h2 className={styles.formTitle} id="inquiry-form-title">
            Send an inquiry
          </h2>
          <p className={styles.formIntro}>
            Share as much detail as helpful—including product names or preferred
            finishes.
          </p>
          <ContactForm />
        </section>
      </div>
    </main>
  );
}
