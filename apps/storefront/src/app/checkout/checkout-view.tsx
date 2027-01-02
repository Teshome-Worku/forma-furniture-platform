"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useStorefrontStore } from "@/components/providers/storefront-store-provider";
import { ToastMessage } from "@/components/toast-message";
import { formatCatalogPrice } from "@/data/products";
import styles from "./checkout.module.css";

type SubmittedOrder = {
  orderNumber: string;
  subtotalEtb: number;
  itemCount: number;
  customerEmail: string;
};

export function CheckoutView() {
  const { isHydrated, bagItems, bagItemCount, bagSubtotal, clearBag } =
    useStorefrontStore();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("Addis Ababa");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<SubmittedOrder | null>(null);
  const [copiedOrderNumber, setCopiedOrderNumber] = useState(false);

  async function handleCopyOrderNumber() {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.orderNumber);
      setCopiedOrderNumber(true);
      window.setTimeout(() => setCopiedOrderNumber(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryCity,
          deliveryAddress,
          notes,
          items: bagItems.map((item) => ({
            productId: item.product.id,
            finishColor: item.finishColor,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        orderNumber?: string;
        subtotalEtb?: number;
        itemCount?: number;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.orderNumber) {
        setError(payload.error || "Could not place your order. Please try again.");
        return;
      }

      setConfirmation({
        orderNumber: payload.orderNumber,
        subtotalEtb: payload.subtotalEtb ?? bagSubtotal,
        itemCount: payload.itemCount ?? bagItemCount,
        customerEmail: customerEmail.trim(),
      });
      clearBag();
    } catch {
      setError("Network error while submitting your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Order request</p>
        <div className={styles.headerRow}>
          <h1 className={styles.heading}>Checkout</h1>
          {!confirmation ? (
            <Link className={styles.backLink} href="/bag">
              ← Back to bag
            </Link>
          ) : null}
        </div>
      </header>

      {confirmation ? (
        <section className={styles.confirmationCard} aria-live="polite">
          <span className={styles.confirmBadge}>Order received</span>
          <h2 className={styles.sectionTitle}>Thank you for your order.</h2>

          <div className={styles.orderCodeRow}>
            <p className={styles.orderCode}>{confirmation.orderNumber}</p>
            <button
              type="button"
              className={styles.copyBtn}
              onClick={handleCopyOrderNumber}
              aria-label="Copy order number"
            >
              {copiedOrderNumber ? "Copied ✓" : "Copy"}
            </button>
          </div>

          <p className={styles.trackHint}>
            Save your order number — you&apos;ll need it along with your email
            address to track your order status anytime.
          </p>

          <p className={styles.sectionIntro} style={{ marginBottom: "0.85rem" }}>
            We&apos;ve recorded your request for{" "}
            <strong>
              {confirmation.itemCount}{" "}
              {confirmation.itemCount === 1 ? "piece" : "pieces"}
            </strong>{" "}
            totalling <strong>{formatCatalogPrice(confirmation.subtotalEtb)}</strong>.
          </p>
          <p className={styles.sectionIntro}>
            Our showroom team will contact you at{" "}
            <strong>{confirmation.customerEmail}</strong> to confirm delivery
            scheduling and payment details.
          </p>
          <div className={styles.confirmActions}>
            <Link
              className={styles.primaryBtn}
              href={`/orders/track?order=${encodeURIComponent(confirmation.orderNumber)}`}
            >
              Track this order
            </Link>
            <Link className={styles.secondaryBtn} href="/shop">
              Continue shopping
            </Link>
          </div>
        </section>
      ) : !isHydrated ? (
        <section className={styles.emptyCard}>
          <p className={styles.sectionIntro} style={{ margin: 0 }}>
            Loading your bag items…
          </p>
        </section>
      ) : bagItems.length === 0 ? (
        <section className={styles.emptyCard}>
          <h2 className={styles.sectionTitle}>Your bag is empty.</h2>
          <p className={styles.sectionIntro}>
            Add furniture pieces to your shopping bag before placing an order.
          </p>
          <div className={styles.confirmActions}>
            <Link className={styles.primaryBtn} href="/shop">
              Explore furniture
            </Link>
          </div>
        </section>
      ) : (
        <div className={styles.layout}>
          <section className={styles.formCard} aria-labelledby="delivery-title">
            <h2 className={styles.sectionTitle} id="delivery-title">
              Delivery &amp; contact details
            </h2>
            <p className={styles.sectionIntro}>
              Enter your details below to reserve your selected pieces.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.fieldGrid}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="checkout-name">
                    Full name *
                  </label>
                  <input
                    id="checkout-name"
                    className={styles.input}
                    type="text"
                    autoComplete="name"
                    placeholder="Abebe Kebede"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="checkout-phone">
                    Phone number *
                  </label>
                  <input
                    id="checkout-phone"
                    className={styles.input}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+251 911 000 000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="checkout-email">
                    Email address *
                  </label>
                  <input
                    id="checkout-email"
                    className={styles.input}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="checkout-city">
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    className={styles.input}
                    type="text"
                    autoComplete="address-level2"
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="checkout-address">
                  Delivery address / landmark *
                </label>
                <input
                  id="checkout-address"
                  className={styles.input}
                  type="text"
                  autoComplete="street-address"
                  placeholder="Bole Sub-City, near Edna Mall"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="checkout-notes">
                  Delivery notes (optional)
                </label>
                <textarea
                  id="checkout-notes"
                  className={styles.textarea}
                  placeholder="Preferred delivery window, floor access, or custom finish notes…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className={styles.notice}>
                <strong>No online payment charged today.</strong> This is a
                demonstration order submission. Your order is saved for showroom
                confirmation, and payment is arranged upon delivery confirmation.
              </div>

              {error ? (
                <ToastMessage
                  type="err"
                  text={error}
                  onDismiss={() => setError(null)}
                />
              ) : null}

              <button
                type="submit"
                className={styles.primaryBtn}
                disabled={submitting}
              >
                {submitting ? "Placing order…" : "Place order request"}
              </button>
            </form>
          </section>

          <aside className={styles.summaryCard} aria-label="Order summary">
            <h2 className={styles.sectionTitle}>Order summary</h2>

            <ul className={styles.itemList}>
              {bagItems.map((item) => (
                <li
                  key={`${item.product.id}::${item.finishColor}`}
                  className={styles.itemRow}
                >
                  <div className={styles.thumb}>
                    <Image
                      src={item.product.image}
                      alt={item.product.imageAlt}
                      fill
                      sizes="64px"
                      className={styles.thumbImg}
                    />
                  </div>
                  <div>
                    <p className={styles.itemName}>{item.product.name}</p>
                    <p className={styles.itemMeta}>
                      {item.finishColor} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className={styles.itemPrice}>
                    {formatCatalogPrice(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className={styles.totals}>
              <div className={styles.totalRow}>
                <dt>Pieces</dt>
                <dd>{bagItemCount}</dd>
              </div>
              <div className={styles.totalRow}>
                <dt>Delivery</dt>
                <dd>Confirmed with order</dd>
              </div>
              <div className={`${styles.totalRow} ${styles.grandTotal}`}>
                <dt>Subtotal</dt>
                <dd>{formatCatalogPrice(bagSubtotal)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      )}
    </main>
  );
}
