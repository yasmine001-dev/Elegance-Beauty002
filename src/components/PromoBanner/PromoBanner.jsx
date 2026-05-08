import styles from "./PromoBanner.module.css";
import Link from "next/link";

export default function PromoBanner() {
  return (
    <section className={styles.promo}>
      <div className={styles.glitter} />
      <img src="/images/promo-model.png" alt="Promo model" className={styles.promoModel} />
      <div className={styles.promoContent}>
        <p className={styles.promoSave}>SAVE ON YOUR</p>
        <p className={styles.promoFirst}>First Order</p>
        <p className={styles.promoOffer}>GET 50% OFF +<br />FREE SHIPPING</p>
        <Link href="/products" className={styles.promoBtn}>AVAIL NOW</Link>
      </div>
    </section>
  );
}
