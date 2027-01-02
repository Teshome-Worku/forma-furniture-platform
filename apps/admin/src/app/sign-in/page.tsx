import { redirect } from "next/navigation";
import { FormaWordmark } from "@forma/ui";
import { getAdminIdentity, getAdminMfaStatus } from "@/lib/admin-auth";
import { SignInForm } from "./sign-in-form";
import styles from "./sign-in.module.css";

export const metadata = { title: "Sign in | ZED Furniture Admin" };
export const instant = false;

export default async function SignInPage() {
  if (await getAdminIdentity()) {
    const mfa = await getAdminMfaStatus();
    redirect(mfa.requiresMfa ? "/sign-in/verify-mfa" : "/dashboard");
  }
  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="sign-in-title">
        <FormaWordmark className={styles.wordmark} />
        <p className={styles.eyebrow}>Administration</p>
        <h1 className={styles.heading} id="sign-in-title">Welcome back</h1>
        <p className={styles.intro}>Sign in with your ZED Furniture administrator account.</p>
        <SignInForm />
        <p className={styles.securityNote}>Access is limited to approved administrator accounts.</p>
      </section>
    </main>
  );
}
