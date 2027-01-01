"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ConfirmModal } from "@/components/confirm-modal";
import { createClient } from "@/lib/supabase/client";
import ui from "../admin-ui.module.css";

type TotpFactor = {
  id: string;
  friendlyName: string;
  createdAt: string;
  status: string;
};

type EnrollmentState = {
  factorId: string;
  qrCode: string;
  secret: string;
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function TwoFactorSection() {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [factors, setFactors] = useState<TotpFactor[]>([]);
  const [enrollment, setEnrollment] = useState<EnrollmentState | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [disableTarget, setDisableTarget] = useState<TotpFactor | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function loadFactors() {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) {
        setFeedback({ type: "err", text: error.message });
        return;
      }
      const verified = (data?.totp ?? [])
        .filter((f) => f.status === "verified")
        .map((f) => ({
          id: f.id,
          friendlyName: f.friendly_name || "Authenticator app",
          createdAt: f.created_at,
          status: f.status,
        }));
      setFactors(verified);
    } catch {
      setFeedback({
        type: "err",
        text: "Could not load two-factor authentication status.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.mfa.listFactors();
        if (!active) return;
        if (error) {
          setFeedback({ type: "err", text: error.message });
          return;
        }
        const verified = (data?.totp ?? [])
          .filter((f) => f.status === "verified")
          .map((f) => ({
            id: f.id,
            friendlyName: f.friendly_name || "Authenticator app",
            createdAt: f.created_at,
            status: f.status,
          }));
        setFactors(verified);
      } catch {
        if (!active) return;
        setFeedback({
          type: "err",
          text: "Could not load two-factor authentication status.",
        });
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleStartEnrollment() {
    setFeedback(null);
    setBusy(true);
    try {
      const supabase = createClient();

      // Remove any abandoned unverified TOTP factors so re-enrollment stays clean
      const { data: existing } = await supabase.auth.mfa.listFactors();
      const stale = (existing?.totp ?? []).filter((f) => f.status !== "verified");
      for (const factor of stale) {
        await supabase.auth.mfa.unenroll({ factorId: factor.id });
      }

      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "FORMA Admin Authenticator",
      });

      if (error || !data?.totp) {
        setFeedback({
          type: "err",
          text:
            error?.message ||
            "Could not start authenticator setup. Ensure TOTP MFA is enabled in your Supabase Auth settings.",
        });
        return;
      }

      setEnrollment({
        factorId: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      });
      setVerifyCode("");
      setCopiedSecret(false);
    } catch {
      setFeedback({
        type: "err",
        text: "Unable to initialize two-factor setup right now.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelEnrollment() {
    if (!enrollment) return;
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase.auth.mfa.unenroll({ factorId: enrollment.factorId });
    } catch {
      // Ignore cleanup errors on cancel
    } finally {
      setEnrollment(null);
      setVerifyCode("");
      setBusy(false);
    }
  }

  async function handleVerifyEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enrollment) return;
    const code = verifyCode.replace(/\D/g, "");
    if (code.length !== 6) {
      setFeedback({
        type: "err",
        text: "Enter the 6-digit code shown in your authenticator app.",
      });
      return;
    }

    setFeedback(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: enrollment.factorId,
        code,
      });

      if (error) {
        setFeedback({
          type: "err",
          text: "That code didn't match. Check your authenticator app clock and try the latest 6-digit code.",
        });
        return;
      }

      setEnrollment(null);
      setVerifyCode("");
      setFeedback({
        type: "ok",
        text: "Two-factor authentication is now enabled. Future sign-ins will ask for a 6-digit code from your authenticator app.",
      });
      await loadFactors();
    } catch {
      setFeedback({
        type: "err",
        text: "Verification failed. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDisableFactor() {
    if (!disableTarget) return;
    setFeedback(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.mfa.unenroll({
        factorId: disableTarget.id,
      });
      if (error) {
        setFeedback({
          type: "err",
          text:
            error.message ||
            "Could not disable two-factor authentication. Sign out and back in with your 6-digit code, then try again.",
        });
        return;
      }
      setDisableTarget(null);
      setFeedback({
        type: "ok",
        text: "Two-factor authentication has been turned off for your account.",
      });
      await loadFactors();
    } catch {
      setFeedback({
        type: "err",
        text: "Unable to remove the authenticator right now.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleCopySecret() {
    if (!enrollment) return;
    try {
      await navigator.clipboard.writeText(enrollment.secret);
      setCopiedSecret(true);
      window.setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      // Clipboard may be unavailable in some browsers
    }
  }

  const isEnabled = factors.length > 0;

  return (
    <section className={ui.card} aria-labelledby="mfa-settings-title">
      <div className={ui.cardHeader} style={{ marginBottom: "0.45rem" }}>
        <div>
          <h2 className={ui.cardTitle} id="mfa-settings-title">
            Two-factor authentication (2FA)
          </h2>
          <p className={ui.productMeta} style={{ marginTop: "0.2rem" }}>
            Protect your administrator account with a time-based 6-digit code from
            Google Authenticator, Authy, 1Password, or Apple Passwords.
          </p>
        </div>
        <span className={`${ui.pill} ${isEnabled ? ui.pillGreen : ui.pillMuted}`}>
          {loading ? "Checking…" : isEnabled ? "Enabled" : "Not enabled"}
        </span>
      </div>

      {feedback ? (
        <div
          className={feedback.type === "ok" ? ui.successBanner : ui.alertBanner}
          role={feedback.type === "ok" ? "status" : "alert"}
          style={{ marginTop: "0.85rem", marginBottom: "0.5rem" }}
        >
          {feedback.text}
        </div>
      ) : null}

      {loading ? (
        <p className={ui.productMeta} style={{ marginTop: "0.85rem" }}>
          Checking authenticator configuration…
        </p>
      ) : enrollment ? (
        <div
          style={{
            marginTop: "1.1rem",
            display: "grid",
            gridTemplateColumns: "auto minmax(0, 1fr)",
            gap: "1.5rem",
            alignItems: "start",
            padding: "1.15rem",
            borderRadius: "0.75rem",
            border: "1px solid color-mix(in srgb, var(--forma-border-subtle) 92%, transparent)",
            background: "var(--forma-color-white)",
          }}
        >
          <div
            style={{
              padding: "0.6rem",
              borderRadius: "0.65rem",
              border: "1px solid color-mix(in srgb, var(--forma-border-subtle) 90%, transparent)",
              background: "#fff",
              display: "grid",
              placeItems: "center",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={enrollment.qrCode}
              alt="Scan this QR code with your authenticator app"
              width={168}
              height={168}
              style={{ display: "block" }}
            />
          </div>

          <div style={{ display: "grid", gap: "0.85rem", minWidth: 0 }}>
            <div>
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--forma-font-ui)",
                  fontSize: "0.86rem",
                  fontWeight: 600,
                  color: "var(--forma-color-charcoal)",
                }}
              >
                Step 1: Scan the QR code
              </p>
              <p className={ui.productMeta} style={{ marginTop: "0.2rem" }}>
                Open your authenticator app, choose &ldquo;Add account&rdquo; or
                &ldquo;Scan QR code&rdquo;, and point your camera at the code.
              </p>
            </div>

            <div>
              <p
                style={{
                  margin: "0 0 0.35rem",
                  fontFamily: "var(--forma-font-ui)",
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: "var(--forma-text-secondary)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Can&apos;t scan? Enter setup key manually
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                <code
                  style={{
                    padding: "0.42rem 0.65rem",
                    borderRadius: "0.4rem",
                    background: "#f4f0e8",
                    color: "var(--forma-color-charcoal)",
                    fontSize: "0.78rem",
                    letterSpacing: "0.08em",
                    wordBreak: "break-all",
                  }}
                >
                  {enrollment.secret}
                </code>
                <button
                  type="button"
                  className={ui.secondaryBtn}
                  style={{ minHeight: "2.1rem", padding: "0.3rem 0.7rem" }}
                  onClick={handleCopySecret}
                >
                  {copiedSecret ? "Copied" : "Copy key"}
                </button>
              </div>
            </div>

            <form
              onSubmit={handleVerifyEnrollment}
              style={{ display: "grid", gap: "0.65rem", marginTop: "0.25rem" }}
            >
              <label
                htmlFor="totp-verify-code"
                style={{
                  fontFamily: "var(--forma-font-ui)",
                  fontSize: "0.86rem",
                  fontWeight: 600,
                  color: "var(--forma-color-charcoal)",
                }}
              >
                Step 2: Enter the 6-digit code
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", alignItems: "center" }}>
                <input
                  id="totp-verify-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  maxLength={6}
                  className={ui.input}
                  value={verifyCode}
                  onChange={(event) =>
                    setVerifyCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  style={{
                    width: "10.5rem",
                    letterSpacing: "0.24em",
                    textAlign: "center",
                    fontVariantNumeric: "tabular-nums",
                  }}
                  required
                />
                <button type="submit" className={ui.primaryBtn} disabled={busy}>
                  {busy ? "Verifying…" : "Verify & enable 2FA"}
                </button>
                <button
                  type="button"
                  className={ui.secondaryBtn}
                  disabled={busy}
                  onClick={handleCancelEnrollment}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : isEnabled ? (
        <div style={{ display: "grid", gap: "0.75rem", marginTop: "1rem" }}>
          {factors.map((factor) => (
            <div
              key={factor.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                padding: "0.95rem 1.05rem",
                borderRadius: "0.65rem",
                border: "1px solid color-mix(in srgb, var(--forma-border-subtle) 90%, transparent)",
                background: "var(--forma-color-white)",
              }}
            >
              <div>
                <p
                  style={{
                    margin: 0,
                    fontFamily: "var(--forma-font-ui)",
                    fontSize: "0.86rem",
                    fontWeight: 600,
                    color: "var(--forma-color-charcoal)",
                  }}
                >
                  {factor.friendlyName}
                </p>
                <p className={ui.productMeta} style={{ marginTop: "0.18rem" }}>
                  TOTP authenticator · Added {formatDate(factor.createdAt)}
                </p>
              </div>
              <button
                type="button"
                className={ui.dangerBtn}
                disabled={busy}
                onClick={() => setDisableTarget(factor)}
              >
                Disable 2FA
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: "1rem" }}>
          <button
            type="button"
            className={ui.primaryBtn}
            disabled={busy}
            onClick={handleStartEnrollment}
          >
            {busy ? "Preparing QR code…" : "Set up authenticator app"}
          </button>
        </div>
      )}

      <ConfirmModal
        open={Boolean(disableTarget)}
        title="Disable two-factor authentication?"
        description="Your account will only require your email and password when signing in. We recommend keeping 2FA enabled for administrator accounts."
        confirmLabel="Disable 2FA"
        pending={busy}
        onCancel={() => setDisableTarget(null)}
        onConfirm={handleDisableFactor}
      />
    </section>
  );
}
