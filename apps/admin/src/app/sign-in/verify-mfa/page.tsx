import { redirect } from "next/navigation";
import { FormaWordmark } from "@forma/ui";
import { getAdminIdentity, getAdminMfaStatus } from "@/lib/admin-auth";
import styles from "../sign-in.module.css";
import { VerifyMfaForm } from "./verify-mfa-form";

export const metadata = { title: "Verify 2FA | ZED Furniture Admin" };
export const instant = false;

export default async function VerifyMfaPage() {
  const identity = await getAdminIdentity();
  if (!identity) redirect("/sign-in");

  const mfa = await getAdminMfaStatus();
  if (!mfa.requiresMfa) redirect("/dashboard");

  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="mfa-title">
        <FormaWordmark className={styles.wordmark} />
        <p className={styles.eyebrow}>Two-Factor Authentication</p>
        <h1 className={styles.heading} id="mfa-title">
          Verify identity
        </h1>
        <p className={styles.intro}>
          Open your authenticator app and enter the 6-digit code for{" "}
          <strong>{identity.email}</strong>.
        </p>
        <VerifyMfaForm />
        <p className={styles.securityNote}>
          Codes refresh every 30 seconds. Keep your authenticator app handy when
          signing in.
        </p>
      </section>
    </main>
  );
}
