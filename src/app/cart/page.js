"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import styles from "./cart.module.css";

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    async function loadCart() {
      if (status === "authenticated") {
        const res = await fetch("/api/cart");
        const data = await res.json();
        setCart(Array.isArray(data) ? data : []);
      } else if (status === "unauthenticated") {
        const stored = JSON.parse(localStorage.getItem("cart") || "[]");
        setCart(stored);
      }
      setCartLoaded(true);
    }
    if (status !== "loading") {
      loadCart();
    }
  }, [status]);

  useEffect(() => {
    if (status === "unauthenticated" && cartLoaded) {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }, [cart, status, cartLoaded]);

  async function updateQuantity(id, newQty) {
    if (newQty < 1) return;
    const updated = cart.map((i) =>
      (i.productId || i._id) === id ? { ...i, quantity: newQty } : i
    );
    setCart(updated);
    if (session) {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart: updated }),
      });
      window.dispatchEvent(new Event("cartUpdated"));
    } else {
      localStorage.setItem("cart", JSON.stringify(updated));
      window.dispatchEvent(new Event("cartUpdated"));
    }
  }

  async function removeItem(id) {
    const updated = cart.filter((i) => (i.productId || i._id) !== id);
    setCart(updated);
    if (session) {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart: updated }),
      });
      window.dispatchEvent(new Event("cartUpdated"));
    } else {
      localStorage.setItem("cart", JSON.stringify(updated));
      window.dispatchEvent(new Event("cartUpdated"));
    }
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = cart.length > 0 ? 5.99 : 0;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Your cart is empty</h2>
        <Link href="/products" className={styles.shopBtn}>
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Shopping Cart</h1>

      <div className={styles.layout}>
        <div className={styles.items}>
          {cart.map((item) => {
            const itemId = item.productId || item._id;
            return (
              <div key={itemId} className={styles.item}>
                <div className={styles.itemImage}>
                  <span>{item.category}</span>
                </div>
                <div className={styles.itemInfo}>
                  <p className={styles.itemName}>{item.name}</p>
                  <p className={styles.itemSub}>{item.subcategory}</p>
                  <p className={styles.itemPrice}>${item.price.toFixed(2)}</p>
                </div>
                <div className={styles.itemQty}>
                  <button onClick={() => updateQuantity(itemId, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(itemId, item.quantity + 1)}>+</button>
                </div>
                <p className={styles.itemTotal}>
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
                <button className={styles.removeBtn} onClick={() => removeItem(itemId)}>✕</button>
              </div>
            );
          })}
        </div>

        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>Order Summary</h2>
          <div className={styles.summaryRows}>
            <div className={styles.row}>
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.row}>
              <span>Shipping</span>
              <span>${shipping.toFixed(2)}</span>
            </div>
            <div className={`${styles.row} ${styles.totalRow}`}>
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            className={styles.checkoutBtn}
            onClick={() => router.push("/checkout")}
          >
            Proceed to Checkout
          </button>

          <Link href="/products" className={styles.continueLink}>
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
