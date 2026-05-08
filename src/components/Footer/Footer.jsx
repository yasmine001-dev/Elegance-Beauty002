import Link from "next/link";
import { FaInstagram, FaFacebook, FaTwitter, FaPinterest, FaLinkedin } from "react-icons/fa";
import styles from "./Footer.module.css";

// const footerLinks = {
//   LIPS:        ["Lipstick", "Lip Gloss", "Lip Balm", "Lip Liner", "Lip Stain"],
//   EYES:        ["Eyeliner", "Mascara", "Eyeshadow", "Eyebrow", "Primer"],
//   FACE:        ["Foundation", "Powder", "Blush", "Contour", "BB Cream"],
//   NAILS:       ["Nail Polish", "Top Coat", "Treatment", "Nail Art", "Gel"],
// };

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.sepLine} />
      {/* <div className={styles.linksSection}>
        {Object.entries(footerLinks).map(([category, items]) => (
          <div key={category} className={styles.column}>
            <h4 className={styles.columnTitle}>{category}</h4>
            <ul className={styles.columnList}>
              {items.map((item) => (
                <li key={item}>
                  <Link href="/products">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div> */}
      <div className={styles.sepLine} />
      <div className={styles.bottom}>
        <p className={styles.connect}>CONNECT</p>
        <div className={styles.socials}>
          <a href="#"><FaInstagram size={20} /></a>
          <a href="#"><FaFacebook size={20} /></a>
          <a href="#"><FaTwitter size={20} /></a>
          <a href="#"><FaPinterest size={20} /></a>
          <a href="#"><FaLinkedin size={20} /></a>
        </div>
        <p className={styles.copy}>Copyright© 2026 Glamour Palette. All Rights Reserved</p>
      </div>
    </footer>
  );
}
