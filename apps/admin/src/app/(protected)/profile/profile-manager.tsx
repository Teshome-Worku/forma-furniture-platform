"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { ConfirmModal } from "@/components/confirm-modal";
import { FeedbackBanner } from "@/components/feedback-banner";
import ui from "../admin-ui.module.css";
import { TwoFactorSection } from "./two-factor-section";
import {
  changePasswordAction,
  requestEmailChangeAction,
  signOutAllDevicesAction,
  signOutOtherDevicesAction,
  updateProfileAvatarAction,
  updateProfileDetailsAction,
} from "./profile-actions";

type ProfileManagerProps = {
  initialName: string;
  initialPhone: string;
  initialJobTitle: string;
  initialAvatarUrl: string | null;
  email: string;
  pendingEmail: string | null;
  createdAt: string | null;
  lastSignInAt: string | null;
  currentDevice: string;
  sessionExpiresAt: string | null;
};

const ROLE_SUGGESTIONS = [
  "Founder",
  "Founder & Creative Director",
  "Store Manager",
  "Operations Manager",
  "Catalog Manager",
  "Showroom Lead",
];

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
  initialPhone,
  initialJobTitle,
  initialAvatarUrl,
  email,
  pendingEmail,
  createdAt,
  lastSignInAt,
  currentDevice,
  sessionExpiresAt,
}: ProfileManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPendingName, startNameTransition] = useTransition();
  const [isPendingEmail, startEmailTransition] = useTransition();
  const [isPendingPw, startPwTransition] = useTransition();
  const [isPendingAvatar, startAvatarTransition] = useTransition();
  const [isPendingSession, startSessionTransition] = useTransition();
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [confirmSignOutOthersOpen, setConfirmSignOutOthersOpen] = useState(false);
  const [confirmSignOutAllOpen, setConfirmSignOutAllOpen] = useState(false);
  const [sessionFeedback, setSessionFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [avatarFeedback, setAvatarFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [fullName, setFullName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [jobTitle, setJobTitle] = useState(initialJobTitle);
  const [savedDetails, setSavedDetails] = useState({
    fullName: initialName.trim(),
    phone: initialPhone.trim(),
    jobTitle: initialJobTitle.trim(),
  });
  const hasProfileChanges =
    fullName.trim() !== savedDetails.fullName ||
    phone.trim() !== savedDetails.phone ||
    jobTitle.trim() !== savedDetails.jobTitle;
  const [nameFeedback, setNameFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailFeedback, setEmailFeedback] = useState<{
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

  const avatarBusy = isUploadingAvatar || isPendingAvatar;

  async function handleAvatarSelect(file: File | undefined) {
    if (!file) return;
    setAvatarFeedback(null);
    setIsUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "avatars");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !payload.url) {
        throw new Error(payload.error || "Could not upload profile picture.");
      }

      const uploadedUrl = payload.url;
      startAvatarTransition(async () => {
        const res = await updateProfileAvatarAction(uploadedUrl);
        if (!res.ok) {
          setAvatarFeedback({
            type: "err",
            text: res.error || "Could not save profile picture.",
          });
        } else {
          setAvatarUrl(uploadedUrl);
          setAvatarFeedback({
            type: "ok",
            text: res.message || "Profile picture updated.",
          });
          router.refresh();
        }
      });
    } catch (err) {
      setAvatarFeedback({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Could not upload profile picture.",
      });
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleAvatarRemove() {
    setAvatarFeedback(null);
    startAvatarTransition(async () => {
      const res = await updateProfileAvatarAction(null);
      setConfirmRemoveOpen(false);
      if (!res.ok) {
        setAvatarFeedback({
          type: "err",
          text: res.error || "Could not remove profile picture.",
        });
      } else {
        setAvatarUrl(null);
        setAvatarFeedback({
          type: "ok",
          text: res.message || "Profile picture removed.",
        });
        router.refresh();
      }
    });
  }

  function handleNameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasProfileChanges) return;
    setNameFeedback(null);
    startNameTransition(async () => {
      const res = await updateProfileDetailsAction({
        fullName,
        phone,
        jobTitle,
      });
      if (!res.ok) {
        setNameFeedback({ type: "err", text: res.error || "Update failed." });
      } else {
        setSavedDetails({
          fullName: fullName.trim(),
          phone: phone.trim(),
          jobTitle: jobTitle.trim(),
        });
        setNameFeedback({ type: "ok", text: res.message || "Saved." });
        router.refresh();
      }
    });
  }

  function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailFeedback(null);
    startEmailTransition(async () => {
      const res = await requestEmailChangeAction({
        newEmail,
        currentPassword: emailPassword,
      });
      if (!res.ok) {
        setEmailFeedback({ type: "err", text: res.error || "Update failed." });
      } else {
        setNewEmail("");
        setEmailPassword("");
        setEmailFeedback({
          type: "ok",
          text: res.message || "Verification email sent.",
        });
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

  function handleSignOutOthers() {
    setSessionFeedback(null);
    startSessionTransition(async () => {
      const res = await signOutOtherDevicesAction();
      setConfirmSignOutOthersOpen(false);
      if (!res.ok) {
        setSessionFeedback({
          type: "err",
          text: res.error || "Could not sign out other devices.",
        });
      } else {
        setSessionFeedback({
          type: "ok",
          text: res.message || "Signed out other devices.",
        });
        router.refresh();
      }
    });
  }

  function handleSignOutAll() {
    setSessionFeedback(null);
    startSessionTransition(async () => {
      const res = await signOutAllDevicesAction();
      setConfirmSignOutAllOpen(false);
      if (!res.ok) {
        setSessionFeedback({
          type: "err",
          text: res.error || "Could not sign out all devices.",
        });
      } else {
        router.push("/sign-in");
        router.refresh();
      }
    });
  }

  return (
    <div className={ui.stack}>
      <section className={ui.card} aria-label="Account summary">
        {avatarFeedback ? (
          <FeedbackBanner
            type={avatarFeedback.type}
            text={avatarFeedback.text}
            onDismiss={() => setAvatarFeedback(null)}
          />
        ) : null}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1.25rem",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "1.15rem",
              minWidth: 0,
              flex: "1 1 16rem",
            }}
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={fullName.trim() || email}
                style={{
                  width: "4.75rem",
                  height: "4.75rem",
                  flexShrink: 0,
                  borderRadius: "999px",
                  objectFit: "cover",
                  border: "2px solid #dde8e1",
                }}
              />
            ) : (
              <div
                aria-hidden="true"
                style={{
                  display: "grid",
                  width: "4.75rem",
                  height: "4.75rem",
                  flexShrink: 0,
                  placeItems: "center",
                  borderRadius: "999px",
                  background: "#dde8e1",
                  color: "#2b4233",
                  fontFamily: "var(--forma-font-editorial)",
                  fontSize: "1.75rem",
                  fontWeight: 600,
                }}
              >
                {getInitials(fullName, email)}
              </div>
            )}

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "0.55rem",
                }}
              >
                <h2 className={ui.cardTitle} style={{ fontSize: "1.55rem" }}>
                  {fullName.trim() || "Administrator"}
                </h2>
                <span className={`${ui.pill} ${ui.pillGreen}`}>
                  {jobTitle.trim() || "Administrator"}
                </span>
              </div>
              <p
                className={ui.productMeta}
                style={{ marginTop: "0.25rem", fontSize: "0.84rem" }}
              >
                {email}
                {phone.trim() ? ` · ${phone.trim()}` : ""}
              </p>
              <p
                className={ui.productMeta}
                style={{ marginTop: "0.3rem", fontSize: "0.74rem" }}
              >
                JPG, PNG, WebP, or AVIF · Max 10 MB
              </p>
            </div>
          </div>

          <div className={ui.headerActions}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              hidden
              disabled={avatarBusy}
              onChange={(e) => void handleAvatarSelect(e.target.files?.[0])}
            />
            <button
              type="button"
              className={ui.primaryBtn}
              disabled={avatarBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              {avatarBusy
                ? "Updating…"
                : avatarUrl
                  ? "Replace photo"
                  : "Upload photo"}
            </button>
            {avatarUrl ? (
              <button
                type="button"
                className={ui.dangerBtn}
                disabled={avatarBusy}
                onClick={() => setConfirmRemoveOpen(true)}
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>

        <div
          className={ui.formGrid}
          style={{
            marginTop: "1.35rem",
            paddingTop: "1rem",
            borderTop:
              "1px solid color-mix(in srgb, var(--forma-border-subtle) 75%, transparent)",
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
          <FeedbackBanner
            type={nameFeedback.type}
            text={nameFeedback.text}
            onDismiss={() => setNameFeedback(null)}
          />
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
            <span className={ui.fieldLabel}>Role / title</span>
            <input
              className={ui.input}
              list="forma-role-suggestions"
              maxLength={60}
              placeholder="e.g. Founder, Store Manager"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
            <datalist id="forma-role-suggestions">
              {ROLE_SUGGESTIONS.map((role) => (
                <option key={role} value={role} />
              ))}
            </datalist>
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Phone number</span>
            <input
              className={ui.input}
              type="tel"
              autoComplete="tel"
              placeholder="+251 911 234 567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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

        <p className={ui.productMeta} style={{ marginTop: "0.75rem" }}>
          Role/title is a display label only and does not change workspace permissions.
        </p>

        <div className={ui.headerActions} style={{ marginTop: "1.25rem" }}>
          <button
            type="submit"
            className={ui.primaryBtn}
            disabled={isPendingName || !hasProfileChanges}
            style={
              !hasProfileChanges
                ? { opacity: 0.5, cursor: "not-allowed" }
                : undefined
            }
          >
            {isPendingName ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>

      <form className={ui.card} onSubmit={handleEmailSubmit}>
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle}>Change email address</h2>
            <p className={ui.productMeta}>
              Your email only updates after you click the verification link sent by Supabase Auth.
            </p>
          </div>
        </div>

        {pendingEmail ? (
          <div className={ui.alertBanner} role="status">
            <p className={ui.alertTitle}>Verification pending</p>
            <p style={{ margin: 0 }}>
              A change to <strong>{pendingEmail}</strong> is awaiting confirmation. Check both your current and new email inboxes to complete it.
            </p>
          </div>
        ) : null}

        {emailFeedback ? (
          <FeedbackBanner
            type={emailFeedback.type}
            text={emailFeedback.text}
            onDismiss={() => setEmailFeedback(null)}
          />
        ) : null}

        <div className={ui.formGrid}>
          <label className={ui.formField}>
            <span className={ui.fieldLabel}>New email address</span>
            <input
              className={ui.input}
              type="email"
              autoComplete="email"
              required
              placeholder="new-owner@example.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </label>

          <label className={ui.formField}>
            <span className={ui.fieldLabel}>Current password</span>
            <input
              className={ui.input}
              type="password"
              autoComplete="current-password"
              required
              value={emailPassword}
              onChange={(e) => setEmailPassword(e.target.value)}
            />
          </label>
        </div>

        <div className={ui.headerActions} style={{ marginTop: "1.25rem" }}>
          <button
            type="submit"
            className={ui.primaryBtn}
            disabled={isPendingEmail}
          >
            {isPendingEmail ? "Sending verification…" : "Send verification link"}
          </button>
        </div>
      </form>

      <form className={ui.card} onSubmit={handlePasswordSubmit}>
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle}>Change password</h2>
            <p className={ui.productMeta}>
              Confirm your current password before setting a new one (minimum 8
              characters).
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
          <FeedbackBanner
            type={pwFeedback.type}
            text={pwFeedback.text}
            onDismiss={() => setPwFeedback(null)}
          />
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

      <section className={ui.card} aria-labelledby="sessions-title">
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle} id="sessions-title">
              Sessions &amp; security
            </h2>
            <p className={ui.productMeta}>
              Review your current signed-in session and revoke access on other devices.
            </p>
          </div>
          <span className={`${ui.pill} ${ui.pillGreen}`}>Active now</span>
        </div>

        {sessionFeedback ? (
          <FeedbackBanner
            type={sessionFeedback.type}
            text={sessionFeedback.text}
            onDismiss={() => setSessionFeedback(null)}
          />
        ) : null}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            padding: "1rem 1.15rem",
            border: "1px solid color-mix(in srgb, var(--forma-border-subtle) 90%, transparent)",
            borderRadius: "0.65rem",
            background: "var(--forma-color-white)",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontWeight: 600, fontSize: "0.9rem" }}>
              {currentDevice}
            </p>
            <p className={ui.productMeta} style={{ marginTop: "0.25rem", fontSize: "0.78rem" }}>
              Last sign-in: {formatDate(lastSignInAt)}
              {sessionExpiresAt
                ? ` · Session token refreshes by ${formatDate(sessionExpiresAt)}`
                : ""}
            </p>
          </div>
          <span className={`${ui.pill} ${ui.pillGreen}`}>This device</span>
        </div>

        <p className={ui.productMeta} style={{ marginTop: "0.85rem", fontSize: "0.76rem" }}>
          If you suspect unauthorized access or used a shared computer, sign out all other devices immediately and update your password.
        </p>

        <div className={ui.headerActions} style={{ marginTop: "1.25rem" }}>
          <button
            type="button"
            className={ui.secondaryBtn}
            disabled={isPendingSession}
            onClick={() => setConfirmSignOutOthersOpen(true)}
          >
            Sign out other devices
          </button>
          <button
            type="button"
            className={ui.dangerBtn}
            disabled={isPendingSession}
            onClick={() => setConfirmSignOutAllOpen(true)}
          >
            Sign out all devices
          </button>
        </div>
      </section>

      <TwoFactorSection />

      <ConfirmModal
        open={confirmRemoveOpen}
        title="Remove profile picture?"
        description="Your profile will switch back to displaying your initials across the admin workspace."
        confirmLabel="Remove photo"
        pending={isPendingAvatar}
        onCancel={() => setConfirmRemoveOpen(false)}
        onConfirm={handleAvatarRemove}
      />

      <ConfirmModal
        open={confirmSignOutOthersOpen}
        title="Sign out all other devices?"
        description="Every other browser or device signed into this administrator account will be signed out. Your current session will stay active."
        confirmLabel="Sign out others"
        pending={isPendingSession}
        onCancel={() => setConfirmSignOutOthersOpen(false)}
        onConfirm={handleSignOutOthers}
      />

      <ConfirmModal
        open={confirmSignOutAllOpen}
        title="Sign out all devices?"
        description="Every device including this browser will be signed out immediately, and you will be returned to the sign-in screen."
        confirmLabel="Sign out all"
        pending={isPendingSession}
        onCancel={() => setConfirmSignOutAllOpen(false)}
        onConfirm={handleSignOutAll}
      />
    </div>
  );
}
