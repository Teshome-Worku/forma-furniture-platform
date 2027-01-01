"use client";

import { useActionState, useState } from "react";
import { signOutAction, verifyMfaAction } from "@/app/auth-actions";
import styles from "../sign-in.module.css";

export function VerifyMfaForm() {
  const [state, action, pending] = useActionState(verifyMfaAction, null);
  const [code, setCode] = useState("");

  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <form className={styles.form} action={action}>
        <label className={styles.label} htmlFor="mfa-code">
          6-digit verification code
        </label>
        <input
          className={styles.input}
          id="mfa-code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000 000"
          maxLength={7}
          value={code}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
            setCode(digits);
          }}
          style={{
            letterSpacing: "0.28em",
            fontSize: "1.2rem",
            textAlign: "center",
            fontVariantNumeric: "tabular-nums",
          }}
          autoFocus
          required
        />

        {state?.error ? (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        ) : null}

        <button className={styles.submit} type="submit" disabled={pending}>
          {pending ? "Verifying…" : "Verify & continue"}
        </button>
      </form>

      <form action={signOutAction} style={{ marginTop: "0.25rem" }}>
        <button
          type="submit"
          style={{
            width: "100%",
            minHeight: "2.5rem",
            border: "1px solid color-mix(in srgb, var(--forma-border-subtle) 95%, transparent)",
            borderRadius: "0.5rem",
            background: "transparent",
            color: "var(--forma-text-secondary)",
            fontFamily: "var(--forma-font-ui)",
            fontSize: "0.74rem",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          Cancel &amp; sign out
        </button>
      </form>
    </div>
  );
}
