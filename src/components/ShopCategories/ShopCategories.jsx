import Link from "next/link";
import styles from "./ShopCategories.module.css";

const categories = [
  { img: "/images/lips.png",     label: "LIPS",      href: "/products?category=lips"  },
  { img: "/images/eye.png",      label: "EYES",      href: "/products?category=eyes"  },
  { img: "/images/face.png",     label: "FACE",      href: "/products?category=face"  },
  { img: "/images/nails.png",    label: "NAILS",     href: "/products?category=nails" },
];

export default function ShopCategories() {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>SHOP FROM CATEGORIES</h2>
      <div className={styles.headingLine} />
      <div className={styles.circlesRow}>
        {categories.map((cat) => (
          <Link key={cat.label} href={cat.href} className={styles.catItem}>
            <div className={styles.circle}>
              <img src={cat.img} alt={cat.label} />
            </div>
            <span className={styles.label}>{cat.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
