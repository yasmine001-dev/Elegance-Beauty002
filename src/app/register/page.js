"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./register.module.css";

/** Egyptian mobile: 010, 011, 012, 015 followed by 8 digits */
const EG_PHONE_RE = /^(010|011|012|015)\d{8}$/;

const RULES = {
  name:     (v) => v.trim().length < 2 ? "Name must be at least 2 characters" : "",
  email:    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email address",
  phone:    (v) => EG_PHONE_RE.test(v.replace(/\s|-/g, "")) ? "" : "Enter a valid Egyptian number (010/011/012/015 + 8 digits)",
  password: (v) => v.length >= 6 ? "" : "Password must be at least 6 characters",
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setTouched((t) => ({ ...t, [name]: true }));
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  }

  function fieldError(name) {
    return touched[name] ? RULES[name](form[name]) : "";
  }

  /** Return extra CSS class based on validation state */
  function inputClass(name) {
    if (!touched[name]) return "";
    return RULES[name](form[name]) ? styles.inputError : styles.inputValid;
  }

  const isFormValid = Object.keys(RULES).every((k) => RULES[k](form[k]) === "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Touch all fields to reveal errors
    setTouched({ name: true, email: true, phone: true, password: true });
    if (!isFormValid) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
      setLoading(false);
    } else {
      router.push("/login?registered=true");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create Account</h1>
        <p className={styles.subtitle}>Join Glamour Palette today</p>

        {error && <p className={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {/* Full Name */}
          <div className={styles.field}>
            <label>Full Name</label>
            <input
              name="name" type="text" value={form.name}
              onChange={handleChange} onBlur={handleBlur}
              placeholder="Your name"
              className={inputClass("name")}
            />
            {fieldError("name") && <span className={styles.hint}>{fieldError("name")}</span>}
          </div>

          {/* Email */}
          <div className={styles.field}>
            <label>Email</label>
            <input
              name="email" type="email" value={form.email}
              onChange={handleChange} onBlur={handleBlur}
              placeholder="your@email.com"
              className={inputClass("email")}
            />
            {fieldError("email") && <span className={styles.hint}>{fieldError("email")}</span>}
          </div>

          {/* Phone — Egyptian only */}
          <div className={styles.field}>
            <label>Phone</label>
            <input
              name="phone" type="tel" value={form.phone}
              onChange={handleChange} onBlur={handleBlur}
              placeholder="010xxxxxxxx"
              className={inputClass("phone")}
            />
            {fieldError("phone") && <span className={styles.hint}>{fieldError("phone")}</span>}
          </div>

          {/* Password */}
          <div className={styles.field}>
            <label>Password</label>
            <input
              name="password" type="password" value={form.password}
              onChange={handleChange} onBlur={handleBlur}
              placeholder="Min 6 characters"
              className={inputClass("password")}
            />
            {fieldError("password") && <span className={styles.hint}>{fieldError("password")}</span>}
          </div>

          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className={styles.link}>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
