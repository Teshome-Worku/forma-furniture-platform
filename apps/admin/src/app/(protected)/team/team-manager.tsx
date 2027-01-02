"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import modalStyles from "@/components/admin-modal.module.css";
import { ConfirmModal } from "@/components/confirm-modal";
import { FeedbackBanner } from "@/components/feedback-banner";
import ui from "../admin-ui.module.css";
import { addAdminMemberAction, revokeAdminAccessAction } from "./team-actions";

export type AdminTeamMember = {
  userId: string;
  email: string;
  fullName: string;
  jobTitle: string;
  avatarUrl: string | null;
  confirmed: boolean;
  addedAt: string;
  lastSignInAt: string | null;
};

type TeamManagerProps = {
  members: AdminTeamMember[];
  currentAdminId: string;
};

function formatDate(value: string | null): string {
  if (!value) return "Never";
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

export function TeamManager({ members, currentAdminId }: TeamManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<AdminTeamMember | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [mode, setMode] = useState<"invite" | "password">("invite");
  const [tempPassword, setTempPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) setModalOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, isPending]);

  function openAddModal() {
    setFormError(null);
    setEmail("");
    setFullName("");
    setJobTitle("");
    setTempPassword("");
    setMode("invite");
    setModalOpen(true);
  }

  function handleAddSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFeedback(null);

    startTransition(async () => {
      const res = await addAdminMemberAction({
        email,
        fullName,
        jobTitle,
        mode,
        tempPassword,
      });

      if (!res.ok) {
        setFormError(res.error || "Could not add administrator.");
      } else {
        setModalOpen(false);
        setFeedback({
          type: "ok",
          text: res.message || "Administrator added.",
        });
        router.refresh();
      }
    });
  }

  function handleRevokeConfirm() {
    if (!revokeTarget) return;
    const targetId = revokeTarget.userId;
    setFeedback(null);
    startTransition(async () => {
      const res = await revokeAdminAccessAction(targetId);
      setRevokeTarget(null);
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: res.error || "Could not revoke access.",
        });
      } else {
        setFeedback({
          type: "ok",
          text: res.message || "Administrator access revoked.",
        });
      }
      router.refresh();
    });
  }

  return (
    <div className={ui.stack}>
      {feedback ? (
        <FeedbackBanner
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <div>
            <h2 className={ui.cardTitle}>
              Administrators ({members.length})
            </h2>
            <p className={ui.productMeta}>
              Only accounts listed in <code>public.admin_users</code> can sign
              in to this workspace.
            </p>
          </div>
          <button
            type="button"
            className={ui.primaryBtn}
            onClick={openAddModal}
          >
            + Add admin
          </button>
        </div>

        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Member</th>
                <th>Role / title</th>
                <th>Status</th>
                <th>Added</th>
                <th>Last sign-in</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const isSelf = member.userId === currentAdminId;
                const canRevoke = !isSelf && members.length > 1;

                return (
                  <tr key={member.userId}>
                    <td>
                      <div className={ui.productCell}>
                        {member.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={member.avatarUrl}
                            alt={member.fullName || member.email}
                            style={{
                              width: "2.5rem",
                              height: "2.5rem",
                              flexShrink: 0,
                              borderRadius: "999px",
                              objectFit: "cover",
                              border: "1px solid var(--forma-border-subtle)",
                            }}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            style={{
                              display: "grid",
                              width: "2.5rem",
                              height: "2.5rem",
                              flexShrink: 0,
                              placeItems: "center",
                              borderRadius: "999px",
                              background: "#dde8e1",
                              color: "#2b4233",
                              fontFamily: "var(--forma-font-editorial)",
                              fontSize: "1rem",
                              fontWeight: 600,
                            }}
                          >
                            {getInitials(member.fullName, member.email)}
                          </span>
                        )}
                        <div>
                          <p className={ui.productName}>
                            {member.fullName || "Administrator"}{" "}
                            {isSelf ? (
                              <span
                                className={`${ui.pill} ${ui.pillGreen}`}
                                style={{ marginLeft: "0.35rem" }}
                              >
                                You
                              </span>
                            ) : null}
                          </p>
                          <p className={ui.productMeta}>{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`${ui.pill} ${ui.pillAmber}`}>
                        {member.jobTitle || "Administrator"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${ui.pill} ${
                          member.confirmed ? ui.pillGreen : ui.pillMuted
                        }`}
                      >
                        {member.confirmed ? "Active" : "Invite pending"}
                      </span>
                    </td>
                    <td className={ui.tabular}>{formatDate(member.addedAt)}</td>
                    <td className={ui.tabular}>
                      {formatDate(member.lastSignInAt)}
                    </td>
                    <td>
                      {canRevoke ? (
                        <button
                          type="button"
                          disabled={isPending}
                          className={`${ui.smallBtn} ${ui.smallDanger}`}
                          onClick={() => setRevokeTarget(member)}
                        >
                          Revoke
                        </button>
                      ) : (
                        <span className={ui.productMeta}>
                          {isSelf ? "Current user" : "Protected"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen ? (
        <div
          className={modalStyles.backdrop}
          role="presentation"
          onClick={() => {
            if (!isPending) setModalOpen(false);
          }}
        >
          <div
            className={`${modalStyles.dialog} ${modalStyles.dialogWide}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-admin-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={modalStyles.header}>
              <div>
                <p className={modalStyles.eyebrow}>Workspace access</p>
                <h2 className={modalStyles.title} id="add-admin-modal-title">
                  Add administrator
                </h2>
              </div>
              <button
                type="button"
                className={modalStyles.closeBtn}
                disabled={isPending}
                onClick={() => setModalOpen(false)}
                aria-label="Close dialog"
              >
                ×
              </button>
            </div>

            <form
              id="add-admin-form"
              className={modalStyles.body}
              onSubmit={handleAddSubmit}
            >
              {formError ? (
                <div className={ui.alertBanner} role="alert">
                  {formError}
                </div>
              ) : null}

              <div className={ui.formGrid}>
                <label className={ui.formField}>
                  <span className={ui.fieldLabel}>Full name *</span>
                  <input
                    className={ui.input}
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="e.g. Selam Bekele"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </label>

                <label className={ui.formField}>
                  <span className={ui.fieldLabel}>Role / title</span>
                  <input
                    className={ui.input}
                    maxLength={60}
                    placeholder="e.g. Store Manager"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </label>

                <label className={`${ui.formField} ${ui.formFieldFull}`}>
                  <span className={ui.fieldLabel}>Email address *</span>
                  <input
                    className={ui.input}
                    type="email"
                    required
                    placeholder="manager@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>

                <div className={`${ui.formField} ${ui.formFieldFull}`}>
                  <span className={ui.fieldLabel}>Account setup method</span>
                  <div className={ui.checkboxRow}>
                    <label className={ui.checkboxLabel}>
                      <input
                        type="radio"
                        name="adminSetupMode"
                        checked={mode === "invite"}
                        onChange={() => setMode("invite")}
                      />
                      <span>Send email invitation (recommended)</span>
                    </label>
                    <label className={ui.checkboxLabel}>
                      <input
                        type="radio"
                        name="adminSetupMode"
                        checked={mode === "password"}
                        onChange={() => setMode("password")}
                      />
                      <span>Set temporary password</span>
                    </label>
                  </div>
                </div>

                {mode === "password" ? (
                  <label className={`${ui.formField} ${ui.formFieldFull}`}>
                    <span className={ui.fieldLabel}>
                      Temporary password (min 8 characters) *
                    </span>
                    <input
                      className={ui.input}
                      type="password"
                      minLength={8}
                      required
                      value={tempPassword}
                      onChange={(e) => setTempPassword(e.target.value)}
                    />
                  </label>
                ) : null}
              </div>

              <p
                className={ui.productMeta}
                style={{ marginTop: "0.9rem", fontSize: "0.76rem" }}
              >
                If an Auth account already exists for this email, it will be
                granted administrator access immediately without resetting its
                password.
              </p>
            </form>

            <div className={modalStyles.footer}>
              <button
                type="button"
                className={modalStyles.cancelBtn}
                disabled={isPending}
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-admin-form"
                className={modalStyles.confirmBtn}
                disabled={isPending}
              >
                {isPending
                  ? "Adding…"
                  : mode === "invite"
                    ? "Send invite"
                    : "Create admin"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(revokeTarget)}
        title="Revoke administrator access?"
        itemName={revokeTarget?.fullName || revokeTarget?.email}
        description="They will immediately lose access to the ZED Furniture admin workspace. You can re-add them later if needed."
        confirmLabel="Revoke access"
        pending={isPending}
        onCancel={() => setRevokeTarget(null)}
        onConfirm={handleRevokeConfirm}
      />
    </div>
  );
}
