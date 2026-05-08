import Link from "next/link";
import styles from "./orderSuccess.module.css";

export default function OrderSuccessPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.icon}>✓</div>
        <h1 className={styles.title}>Order Placed!</h1>
        <p className={styles.subtitle}>
          Thank you for your purchase. Your order is being processed.
        </p>
        <div className={styles.buttons}>
          <Link href="/orders" className={styles.primaryBtn}>
            View My Orders
          </Link>
          <Link href="/products" className={styles.secondaryBtn}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
