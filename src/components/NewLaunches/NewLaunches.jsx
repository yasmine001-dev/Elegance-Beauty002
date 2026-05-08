import styles from "./NewLaunches.module.css";
import Link from "next/link";

const launches = [
  { img: "/images/face.png", title: '"ROSY CHEEKS IN A BRUSHSTROKE"', subtitle: "Unleash Your Inner Glow!", href: "/products?category=face" },
  { img: "/images/lips.png", title: '"LIPSTICK LOVE: PAINT YOUR SMILE WITH CONFIDENCE!"', subtitle: "Unleash Your Inner Glow!", href: "/products?category=lips" },
];

export default function NewLaunches() {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>NEW GLAM LAUNCHES</h2>
      <div className={styles.headingLine} />
      <div className={styles.grid}>
        {launches.map((item, i) => (
          <Link key={i} href={item.href} className={styles.card}>
            <div className={styles.imageBox}>
              <img src={item.img} alt={item.title} className={styles.img} />
              <div className={styles.overlay} />
            </div>
            <div className={styles.cardText}>
              <p className={styles.cardTitle}>{item.title}</p>
              <p className={styles.cardSub}><em>{item.subtitle}</em></p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
