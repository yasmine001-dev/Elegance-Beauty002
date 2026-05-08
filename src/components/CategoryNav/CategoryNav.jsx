import Link from "next/link";
import styles from "./CategoryNav.module.css";

const categories = [
  { label: "Home",       href: "/" },
  { label: "Makeup",     href: "/products?category=face" },
  { label: "Collection", href: "/products" },
  { label: "Offers",     href: "/products" },
];

export default function CategoryNav() {
  return (
    <>
      <div className={styles.sepLine} />
      <nav className={styles.catNav}>
        {categories.map((cat) => (
          <Link key={cat.label} href={cat.href} className={styles.catLink}>
            {cat.label}
          </Link>
        ))}
      </nav>
      <div className={styles.sepLine} />
    </>
  );
}
