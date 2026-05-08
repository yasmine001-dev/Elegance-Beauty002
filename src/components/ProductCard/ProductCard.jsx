import Link from "next/link";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product }) {
  return (
    <div className={styles.card}>
      <div className={styles.imageBox}>
        {product.image && product.image !== "/images/placeholder.jpg" ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={product.image} alt={product.name} className={styles.productImage} />
        ) : (
          <div className={styles.imagePlaceholder}>
            <span>{product.category.toUpperCase()}</span>
          </div>
        )}
        {product.stock === 0 && (
          <span className={styles.outOfStock}>Out of Stock</span>
        )}
      </div>
      <div className={styles.info}>
        <span className={styles.subcategory}>{product.subcategory}</span>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.description}>{product.description}</p>
        <div className={styles.bottom}>
          <span className={styles.price}>${product.price.toFixed(2)}</span>
          <Link href={`/products/${product._id}`} className={styles.btn}>View</Link>
        </div>
      </div>
    </div>
  );
}
