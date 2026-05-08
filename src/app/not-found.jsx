import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.errorCode}>404</h1>
        <h2 className={styles.title}>Page Not Found</h2>
        <p className={styles.description}>
          We couldn't find the page you're looking for. It might have been moved or deleted.
        </p>
        <Link href="/" className={styles.btn}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}
