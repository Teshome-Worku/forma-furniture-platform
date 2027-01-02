import Link from "next/link";
import styles from "./unauthorized.module.css";

export const metadata = { title: "Access unavailable | ZED Furniture Admin" };

export default function UnauthorizedPage() {
  return (
    <main className={styles.page}>
      <p className={styles.eyebrow}>Restricted area</p>
      <h1 className={styles.title}>Administrator access required</h1>
      <p className={styles.copy}>This account is not approved to access the ZED Furniture admin workspace.</p>
      <Link className={styles.link} href="/sign-in">Return to sign in</Link>
    </main>
  );
}
