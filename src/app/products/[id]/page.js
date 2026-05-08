"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import styles from "./productDetail.module.css";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProduct(data);
        setLoading(false);
      });
  }, [id]);

  // FIX: Save to DB for logged-in users, localStorage for guests
  async function addToCart() {
    if (session) {
      // Load current DB cart, merge, save back
      try {
        const res = await fetch("/api/cart");
        const data = await res.json();
        const dbCart = Array.isArray(data) ? data : [];
        const existing = dbCart.find(
          (i) => (i.productId || i._id) === product._id
        );
        const updated = existing
          ? dbCart.map((i) =>
              (i.productId || i._id) === product._id
                ? { ...i, quantity: i.quantity + quantity }
                : i
            )
          : [
              ...dbCart,
              {
                productId: product._id,
                name: product.name,
                price: product.price,
                category: product.category,
                subcategory: product.subcategory,
                quantity,
              },
            ];

        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart: updated }),
        });
      } catch (err) {
        console.error("Failed to update cart:", err);
      }
    } else {
      // Guest: use localStorage
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existing = cart.find((i) => i._id === product._id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        cart.push({ ...product, quantity });
      }
      localStorage.setItem("cart", JSON.stringify(cart));
    }

    window.dispatchEvent(new Event("cartUpdated"));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (loading) return <p className={styles.loading}>Loading...</p>;
  if (!product) return <p className={styles.loading}>Product not found.</p>;

  return (
    <div className={styles.page}>
      <button className={styles.back} onClick={() => router.back()}>
        ← Back
      </button>

      <div className={styles.layout}>
        <div className={styles.imageSide}>
          {product.image && product.image !== "/images/placeholder.jpg" ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={product.image} alt={product.name} className={styles.productImage} />
          ) : (
            <div className={styles.imagePlaceholder}>
              <span>{product?.category?.toUpperCase()}</span>
            </div>
          )}
        </div>

        <div className={styles.infoSide}>
          <span className={styles.subcategory}>{product.subcategory}</span>
          <h1 className={styles.name}>{product.name}</h1>
          <p className={styles.description}>{product.description}</p>

          <div className={styles.price}>${product?.price?.toFixed(2)}</div>

          <div className={styles.stock}>
            {product.stock > 0 ? (
              <span className={styles.inStock}>
                ✓ In Stock ({product.stock} left)
              </span>
            ) : (
              <span className={styles.outOfStock}>✗ Out of Stock</span>
            )}
          </div>

          {product.stock > 0 && (
            <div className={styles.actions}>
              <div className={styles.quantity}>
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                >
                  +
                </button>
              </div>

              <button className={styles.addBtn} onClick={addToCart}>
                {added ? "✓ Added to Cart!" : "Add to Cart"}
              </button>
            </div>
          )}
        </div>
      </div>

      <ReviewSection product={product} session={session} />
    </div>
  );
}

function ReviewSection({ product, session }) {
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState(product.ratings || []);

  async function submitReview() {
    if (!session) return alert("Please login to leave a review");
    if (!review.trim()) return;

    setSubmitting(true);
    const res = await fetch(`/api/products/${product._id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, review }),
    });

    if (res.ok) {
      // FIX: use session user name directly since API returns ObjectId not populated
      const newReview = {
        rating,
        review,
        user: { name: session.user.name },
      };
      setReviews([...reviews, newReview]);
      setReview("");
      setRating(5);
    }
    setSubmitting(false);
  }

  return (
    <div className={styles.reviewSection}>
      <h2 className={styles.reviewTitle}>Reviews ({reviews.length})</h2>

      {reviews.length === 0 && (
        <p className={styles.noReviews}>No reviews yet. Be the first!</p>
      )}

      <div className={styles.reviewList}>
        {reviews.map((r, i) => (
          <div key={i} className={styles.reviewCard}>
            <div className={styles.reviewHeader}>
              {/* FIX: handle both populated {name} and plain string */}
              <span className={styles.reviewUser}>
                {r.user?.name || r.user || "Customer"}
              </span>
              <span className={styles.reviewRating}>
                {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)}
              </span>
            </div>
            <p className={styles.reviewText}>{r.review}</p>
          </div>
        ))}
      </div>

      {session && (
        <div className={styles.addReview}>
          <h3>Leave a Review</h3>
          <div className={styles.stars}>
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                className={`${styles.star} ${
                  s <= rating ? styles.activeStar : ""
                }`}
                onClick={() => setRating(s)}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            className={styles.reviewInput}
            placeholder="Write your review..."
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={3}
          />
          <button
            className={styles.submitReview}
            onClick={submitReview}
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      )}
    </div>
  );
}
