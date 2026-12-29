"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import ui from "../admin-ui.module.css";
import {
  changePasswordAction,
  updateProfileNameAction,
} from "./profile-actions";

type ProfileManagerProps = {
  initialName: string;
  email: string;
  createdAt: string | null;
  lastSignInAt: string | null;
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "A";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileManager({
  initialName,
  email,
  createdAt,
  lastSignInAt,
}: ProfileManagerProps) {
  const router = useRouter();
  const [isPendingName, startNameTransition] = useTransition();
  const [isPendingPw, startPwTransition] = useTransition();

  const [fullName, setFullName] = useState(initialName);
  const [nameFeedback, setNameFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function handleNameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNameFeedback(null);
    startNameTransition(async () => {
      const res = await updateProfileNameAction(fullName);
      if (!res.ok) {
        setNameFeedback({ type: "err", text: res.error || "Update failed." });
      } else {
        setNameFeedback({ type: "ok", text: res.message || "Saved." });
        router.refresh();
      }
    });
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPwFeedback(null);
    startPwTransition(async () => {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!res.ok) {
        setPwFeedback({ type: "err", text: res.error || "Update failed." });
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPwFeedback({
          type: "ok",
          text: res.message || "Password updated.",
        });
      }
    });
  }

  return (
    <div className={ui.stack}>
      <section className={ui.card} aria-label="Account summary">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "1.15rem",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              display: "grid",
              width: "3.75rem",
              height: "3.75rem",
              flexShrink: 0,
              placeItems: "center",
              borderRadius: "999px",
              background: "#dde8e1",
              color: "#2b4233",
              fontFamily: "var(--forma-font-editorial)",
              fontSize: "1.55rem",
              fontWeight: 600,
            }}
          >
            {getInitials(fullName, email)}
          </div>

          <div style={{ minWidth: 0, flex: "1 1 14rem" }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0.55rem",
              }}
            >
              <h2 className={ui.cardTitle} style={{ fontSize: "1.5rem" }}>
                {fullName.trim() || "Administrator"}
              </h2>
              <span className={`${ui.pill} ${ui.pillGreen}`}>Administrator</span>
            </div>
            <p className={ui.productMeta} style={{ marginTop: "0.25rem", fontSize: "0.84rem" }}>
              {email}
            </p>
          </div>
        </div>

        <div
          className={ui.formGrid}
          style={{
            marginTop: "1.25rem",
            paddingTop: "1rem",
            borderTop: "1px solid color-mix(in srgb, var(--forma-border-subtle) 75%, transparent)",
          }}
        >
          <div>
            <p className={ui.statLabel}>Account created</p>
            <p style={{ margin: "0.3rem 0 0", fontSize: "0.88rem" }}>
              {formatDate(createdAt)}
            </p>
          </div>
          <div>
            <p className={ui.statLabel}>Last sign-in</p>
            <p style={{ margin: "0.3rem 0 0", fontSize: "0.88rem" }}>
              {formatDate(lastSignInAt)}
            </p>
          </div>
        </div>
      </section>

      <form className={ui.card} onSubmit={handleNameSubmit}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Profile details</h2>
        </div>

        {nameFeedback ? (
          <div
            className={
              nameFeedback.type === "err" ? ui.alertBanner : ui.successBanner
            }
            role={nameFeedback.type === "err" ? "alert" : "status"}
          >
            {nameFeedback.text}
          </div>
        ) : null}

        <div className={ui.formGrid}>
          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Display name</span>
            <input
              className={ui.input}
              required
              minLength={2}
              maxLength={80}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Email address (read-only)</span>
            <input
              className={ui.input}
              type="email"
              value={email}
              disabled
              style={{ opacity: 0.72, cursor: "not-allowed" }}
            />
          </label>
        </div>

        <div className={ui.headerActions} style={{ marginTop: "1.25rem" }}>
          <button
            type="submit"
            className={ui.primaryBtn}
            disabled={isPendingName}
          >
            {isPendingName ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>

      <form className={ui.card} onSubmit={handlePasswordSubmit}>
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle}>Change password</h2>
            <p className={ui.productMeta}>
              Confirm your current password before setting a new one (minimum 8 characters).
            </p>
          </div>
          <button
            type="button"
            className={ui.secondaryBtn}
            onClick={() => setShowPasswords((prev) => !prev)}
          >
            {showPasswords ? "Hide passwords" : "Show passwords"}
          </button>
        </div>

        {pwFeedback ? (
          <div
            className={pwFeedback.type === "err" ? ui.alertBanner : ui.successBanner}
            role={pwFeedback.type === "err" ? "alert" : "status"}
          >
            {pwFeedback.text}
          </div>
        ) : null}

        <div className={ui.formGrid}>
          <label className={`${ui.formField} ${ui.formFieldFull}`}>
            <span className={ui.fieldLabel}>Current password</span>
            <input
              className={ui.input}
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>New password</span>
            <input
              className={ui.input}
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Confirm new password</span>
            <input
              className={ui.input}
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </label>
        </div>

        <div className={ui.headerActions} style={{ marginTop: "1.25rem" }}>
          <button
            type="submit"
            className={ui.primaryBtn}
            disabled={isPendingPw}
          >
            {isPendingPw ? "Updating…" : "Update password"}
          </button>
        </div>
      </form>
    </div>
  );
}
