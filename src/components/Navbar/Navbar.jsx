"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { FiSearch, FiShoppingCart, FiUser, FiSettings } from "react-icons/fi";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { data: session } = useSession();
  const [cartCount, setCartCount] = useState(0);

  // FIX: read cart count from DB for logged-in users, localStorage for guests
  useEffect(() => {
    async function updateCart() {
      if (session) {
        try {
          const res = await fetch("/api/cart");
          const data = await res.json();
          const count = Array.isArray(data)
            ? data.reduce((sum, item) => sum + item.quantity, 0)
            : 0;
          setCartCount(count);
        } catch {
          setCartCount(0);
        }
      } else {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
      }
    }

    updateCart();
    window.addEventListener("cartUpdated", updateCart);
    window.addEventListener("storage", updateCart);

    return () => {
      window.removeEventListener("cartUpdated", updateCart);
      window.removeEventListener("storage", updateCart);
    };
  }, [session]);

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <Link href="/">
          <span className={styles.logoText}>Elegance Beauty</span>
        </Link>
      </div>

      <ul className={styles.navLinks}>
        <li><Link href="/">Home</Link></li>
        <li><Link href="/about">About</Link></li>
        <li><Link href="/products">Products</Link></li>
        <li><Link href="/contact">Contacts</Link></li>
        {session?.user?.role === "admin" && (
          <li>
            <Link href="/admin" className={styles.adminNavLink}>
              Admin Panel
            </Link>
          </li>
        )}
        {session && session.user.role !== "admin" && (
          <li><Link href="/orders">My Orders</Link></li>
        )}
      </ul>

      <div className={styles.navIcons}>
        <FiSearch size={20} />

        <Link href="/cart" className={styles.cartIcon}>
          <FiShoppingCart size={20} />
          {cartCount > 0 && (
            <span className={styles.cartBadge}>{cartCount}</span>
          )}
        </Link>

        {session ? (
          <div className={styles.userMenu}>
            <FiUser size={18} />
            <span className={styles.userName}>{session.user.name}</span>
            {session.user.role === "admin" && (
              <Link href="/admin" className={styles.adminIcon}>
                <FiSettings size={18} />
              </Link>
            )}
            <button
              className={styles.logoutBtn}
              onClick={() => {
                localStorage.removeItem("cart");
                window.dispatchEvent(new Event("cartUpdated"));
                signOut();
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <Link href="/login" className={styles.loginBtn}>
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
