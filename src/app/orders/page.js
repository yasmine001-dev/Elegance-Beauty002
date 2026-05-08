"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./orders.module.css";

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/orders")
        .then((r) => r.json())
        .then((data) => {
          setOrders(Array.isArray(data) ? data : []);
          setLoading(false);
        });
    }
  }, [session]);

  if (status === "loading" || loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>My Orders</h1>

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <p>No orders yet.</p>
          <Link href="/products" className={styles.shopBtn}>Start Shopping</Link>
        </div>
      ) : (
        <div className={styles.list}>
          {orders.map((o) => (
            <div key={o._id} className={styles.orderCard}>
              <div className={styles.orderHeader}>
                <span className={styles.orderId}>#{o._id.slice(-8)}</span>
                <span className={`${styles.badge} ${styles[o.orderStatus]}`}>
                  {o.orderStatus}
                </span>
                <span className={styles.orderDate}>
                  {new Date(o.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className={styles.orderItems}>
                {o.items.map((item, i) => (
                  <span key={i} className={styles.orderItem}>
                    {item.name} <span>x{item.quantity}</span>
                  </span>
                ))}
              </div>

              <div className={styles.orderFooter}>
                <span className={styles.orderTotal}>${o.total?.toFixed(2)}</span>
                <span className={`${styles.badge} ${styles[o.paymentStatus]}`}>
                  {o.paymentStatus}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
