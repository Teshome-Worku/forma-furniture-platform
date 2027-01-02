import type { Metadata } from "next";
import { ContactForm } from "./contact-form";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact | ZED Furniture",
  description:
    "Reach out to ZED Furniture for custom furniture orders, finish samples, showroom inquiries, and trade projects.",
};

export const instant = false;

type ContactPageProps = {
  searchParams: Promise<{
    topic?: string | string[];
    product?: string | string[];
    sku?: string | string[];
    finish?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;
  const requestedTopic = firstParam(params.topic);
  const productName = firstParam(params.product);
  const sku = firstParam(params.sku);
  const finish = firstParam(params.finish);

  const initialMessage = productName
    ? [
        "Hi ZED Furniture team,",
        "",
        "I would like to request availability and lead time for:",
        `- Piece: ${productName}`,
        sku ? `- SKU: ${sku}` : null,
        finish ? `- Preferred finish: ${finish}` : null,
        "",
        "Please share current pricing and estimated delivery timeline.",
      ]
        .filter((line) => line !== null)
        .join("\n")
    : "";

  const initialTopic = requestedTopic || (productName ? "Custom Order" : "General Inquiry");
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
        <aside className={styles.infoCard} aria-label="Showroom contact details">
          <div className={styles.infoBlock}>
            <h2>Studio details</h2>
            <dl className={styles.detailsList}>
              <div className={styles.detailRow}>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:hello@zedfurniture.example">
                    hello@zedfurniture.com
                  </a>
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt>Phone</dt>
                <dd>
                  <a href="tel:+251911000000">+251 911 400 234</a>
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt>Location</dt>
                <dd>Bole Sub-City, Addis Ababa, Ethiopia</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>Hours</dt>
                <dd>Mon – Sat · 9:00 AM – 6:30 PM</dd>
              </div>
            </dl>
          </div>

          <div className={styles.infoBlock}>
            <h2>Follow us</h2>
            <div className={styles.socialRow} aria-label="Social media links">
              <a
                href="#facebook"
                className={styles.socialLink}
                aria-label="Facebook"
                title="Facebook"
              >
                {/* <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z" />
                </svg> */}
                <span>Facebook</span>
              </a>
              <a
                href="#x"
                className={styles.socialLink}
                aria-label="X (placeholder)"
                title="X"
              >
                {/* <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 4l16 16M20 4 4 20" />
                </svg> */}
                <span>Twitter</span>
              </a>
              <a
                href="#linkedin"
                className={styles.socialLink}
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                {/* <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <path d="M8 11v5M8 8.5v.01M12 16v-5m0 2a2 2 0 0 1 4 0v3" />
                </svg> */}
                <span>LinkedIn</span>
              </a>
            </div>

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
        </aside>

        <section className={styles.formCard} aria-labelledby="inquiry-form-title">
          <h2 className={styles.formTitle} id="inquiry-form-title">
            Send an inquiry
          </h2>
          <p className={styles.formIntro}>
            Share as much detail as helpful—including product names or preferred
            finishes.
          </p>
          <ContactForm
            key={`${initialTopic}-${productName}-${finish}`}
            initialTopic={initialTopic}
            initialMessage={initialMessage}
          />
        </section>
      </div>
    </main>
  );
}
