"use client";

import { useState } from "react";
import styles from "./contact.module.css";
import { FiMail, FiPhone, FiMapPin } from "react-icons/fi";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", message: "" });
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>GET IN TOUCH</h1>
        <div className={styles.headingLine} />
        <p className={styles.subtitle}>We would love to hear from you</p>
      </div>

      <div className={styles.layout}>
        <div className={styles.infoSide}>
          <div className={styles.infoCard}>
            <FiMail size={24} className={styles.infoIcon} />
            <div>
              <h4>Email Us</h4>
              <p>hello@glamourpalette.com</p>
            </div>
          </div>
          <div className={styles.infoCard}>
            <FiPhone size={24} className={styles.infoIcon} />
            <div>
              <h4>Call Us</h4>
              <p>+20 100 000 0000</p>
            </div>
          </div>
          <div className={styles.infoCard}>
            <FiMapPin size={24} className={styles.infoIcon} />
            <div>
              <h4>Visit Us</h4>
              <p>Cairo, Egypt</p>
            </div>
          </div>
        </div>

        <div className={styles.formSide}>
          {sent ? (
            <div className={styles.success}>
              <span>✓</span>
              <p>Message sent! We will get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label>Full Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" required />
              </div>
              <div className={styles.field}>
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" required />
              </div>
              <div className={styles.field}>
                <label>Message</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help you?" rows={5} required />
              </div>
              <button type="submit" className={styles.btn}>SEND MESSAGE</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
