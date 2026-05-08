"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./checkout.module.css";
import { loadStripe } from "@stripe/stripe-js";
import {
  CardElement,
  Elements,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

// FIX: Only Stripe + Cash on Delivery as per requirements
const PAYMENT_METHODS = [
  { id: "credit_card", label: "💳 Credit Card (Stripe)" },
  { id: "cash_on_delivery", label: "💵 Cash on Delivery" },
];

// ─── Stripe Card Sub-component ──────────────────────────────────
function StripeCardForm({
  onSubmit,
  loading,
  total,
  form,
  handleChange,
  session,
  paymentMethod,
  setPaymentMethod,
}) {
  const stripe = useStripe();
  const elements = useElements();

  async function handleFormSubmit(e) {
    e.preventDefault();
    await onSubmit(e, stripe, elements);
  }

  return (
    <form onSubmit={handleFormSubmit} className={styles.formSection}>

      {/* Guest Email */}
      {!session && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Guest Checkout</h2>
          <div className={styles.field}>
            <label>Email</label>
            <input
              name="guestEmail"
              type="email"
              placeholder="your@email.com"
              value={form.guestEmail}
              onChange={handleChange}
              required
            />
          </div>
        </div>
      )}

      {/* Shipping Address */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Shipping Address</h2>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <label>Full Name</label>
            <input
              name="fullName"
              placeholder="Your full name"
              value={form.fullName}
              onChange={handleChange}
              required
            />
          </div>
          <div className={styles.field}>
            <label>Phone</label>
            <input
              name="phone"
              placeholder="+20 xxx xxx xxxx"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className={styles.field}>
          <label>Address</label>
          <input
            name="address"
            placeholder="Street address"
            value={form.address}
            onChange={handleChange}
            required
          />
        </div>
        <div className={styles.field}>
          <label>City</label>
          <input
            name="city"
            placeholder="City"
            value={form.city}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {/* Payment Method */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Payment Method</h2>
        <div className={styles.paymentOptions}>
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`${styles.paymentBtn} ${
                paymentMethod === m.id ? styles.activePayment : ""
              }`}
              onClick={() => setPaymentMethod(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Stripe Credit Card */}
        {paymentMethod === "credit_card" && (
          <div className={styles.cardFields}>
            <label className={styles.cardLabel}>Card Details</label>
            <div className={styles.cardElementWrapper}>
              <CardElement
                options={{
                  style: {
                    base: {
                      fontSize: "14px",
                      color: "#ffffff",
                      fontFamily: "Segoe UI, sans-serif",
                      "::placeholder": { color: "#888888" },
                    },
                    invalid: { color: "#c8102e" },
                  },
                }}
              />
            </div>
            <p className={styles.cardNote}>
              🔒 Secured by Stripe — Test card: 4242 4242 4242 4242
            </p>
          </div>
        )}

        {/* Cash on Delivery */}
        {paymentMethod === "cash_on_delivery" && (
          <div className={styles.codSection}>
            <div className={styles.codSteps}>
              <div className={styles.codStep}>
                <span className={styles.codIcon}>🛒</span>
                <span>Place Order</span>
              </div>
              <span className={styles.codArrow}>→</span>
              <div className={styles.codStep}>
                <span className={styles.codIcon}>🚚</span>
                <span>We Deliver</span>
              </div>
              <span className={styles.codArrow}>→</span>
              <div className={styles.codStep}>
                <span className={styles.codIcon}>💵</span>
                <span>Pay on Arrival</span>
              </div>
            </div>
            <p className={styles.codNote}>
              Pay cash to the delivery person when your order arrives.
            </p>
          </div>
        )}
      </div>

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={
          loading ||
          (paymentMethod === "credit_card" && !stripe)
        }
      >
        {loading
          ? "Placing Order..."
          : `Place Order — $${total.toFixed(2)}`}
      </button>
    </form>
  );
}

// ─── Main Checkout Component ─────────────────────────────────────
export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // FIX: start with empty array, load from DB or localStorage in useEffect
  const [cart, setCart] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    address: "",
    city: "",
    phone: "",
    guestEmail: "",
  });

  // FIX: Load cart from DB for logged-in users, localStorage for guests
  useEffect(() => {
    async function loadCart() {
      if (status === "authenticated") {
        try {
          const res = await fetch("/api/cart");
          const data = await res.json();
          setCart(Array.isArray(data) ? data : []);
        } catch {
          setCart([]);
        }
      } else if (status === "unauthenticated") {
        const stored = JSON.parse(localStorage.getItem("cart") || "[]");
        setCart(stored);
      }
      setCartLoaded(true);
    }
    // Only run once session state is resolved (not loading)
    if (status !== "loading") {
      loadCart();
    }
  }, [status]);

  // Redirect to cart if empty (only after cart is loaded)
  useEffect(() => {
    if (cartLoaded && cart.length === 0) {
      router.push("/cart");
    }
  }, [cart, cartLoaded, router]);

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = 5.99;
  const total = subtotal + shipping;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e, stripe, elements) {
    e.preventDefault();
    setLoading(true);

    // Credit Card: run Stripe flow
    let paymentIntentId = null;

    if (paymentMethod === "credit_card") {
      if (!stripe || !elements) {
        alert("Stripe is not loaded yet. Please wait.");
        setLoading(false);
        return;
      }

      const stripeRes = await fetch("/api/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, items: cart }),
      });
      const { clientSecret, error: stripeError } = await stripeRes.json();

      if (stripeError) {
        alert("Payment error: " + stripeError);
        setLoading(false);
        return;
      }

      const { error: confirmError, paymentIntent } =
        await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { name: form.fullName },
          },
        });

      if (confirmError) {
        alert("Payment failed: " + confirmError.message);
        setLoading(false);
        return;
      }

      if (paymentIntent.status !== "succeeded") {
        alert("Payment was not completed. Please try again.");
        setLoading(false);
        return;
      }
      
      paymentIntentId = paymentIntent.id;
    }

    // Create order in DB
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((i) => ({
          productId: i.productId || i._id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          category: i.category,
        })),
        subtotal,
        shipping,
        total,
        paymentMethod,
        paymentIntentId,
        guestEmail: form.guestEmail,
        shippingAddress: {
          fullName: form.fullName,
          address: form.address,
          city: form.city,
          phone: form.phone,
        },
      }),
    });

    const data = await res.json();

    if (res.ok) {
      // FIX: clear cart properly for both logged-in and guest users
      if (session) {
        await fetch("/api/cart", { method: "DELETE" });
      } else {
        localStorage.removeItem("cart");
      }
      window.dispatchEvent(new Event("cartUpdated"));
      router.push(`/order-success?id=${data.orderId}`);
    } else {
      alert("Something went wrong: " + (data.error || "Unknown error"));
      setLoading(false);
    }
  }

  if (!cartLoaded) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--black)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--light-gray)",
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Checkout</h1>

      <div className={styles.layout}>
        {/* Form inside Elements for Stripe */}
        <Elements stripe={stripePromise}>
          <StripeCardForm
            onSubmit={handleSubmit}
            loading={loading}
            total={total}
            form={form}
            handleChange={handleChange}
            session={session}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
          />
        </Elements>

        {/* Order Summary */}
        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>Order Summary</h2>
          <div className={styles.summaryItems}>
            {cart.map((item) => (
              <div
                key={item._id || item.productId}
                className={styles.summaryItem}
              >
                <span className={styles.summaryName}>
                  {item.name}{" "}
                  <span className={styles.summaryQty}>×{item.quantity}</span>
                </span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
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
        </div>
      </div>
    </div>
  );
}
