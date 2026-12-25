"use client";

import { useActionState } from "react";
import { signInAction } from "@/app/auth-actions";
import styles from "./sign-in.module.css";

export function SignInForm() {
  const [state, action, pending] = useActionState(signInAction, null);

  return (
    <form className={styles.form} action={action}>
      <label className={styles.label} htmlFor="email">Email</label>
      <input className={styles.input} id="email" name="email" type="email" autoComplete="username" required />
      <label className={styles.label} htmlFor="password">Password</label>
      <input className={styles.input} id="password" name="password" type="password" autoComplete="current-password" required />
      {state?.error ? <p className={styles.error} role="alert">{state.error}</p> : null}
      <button className={styles.submit} type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
