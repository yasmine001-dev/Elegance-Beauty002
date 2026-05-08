"use client";

import { useState, useEffect } from "react";
import styles from "./AddProductModal.module.css";

const CATEGORIES = ["lips", "eyes", "face", "nails"];

const SUBCATEGORIES = {
  lips: ["Lipstick", "Lip Gloss", "Lip Liner", "Lip Stain", "Lip Balm"],
  eyes: ["Eyeliner", "Mascara", "Eyeshadow", "Eyebrow", "Primer"],
  face: ["Foundation", "Powder", "Blush", "Contour", "BB Cream"],
  nails: ["Nail Polish", "Top Coat", "Treatment", "Nail Art"],
};

const EMPTY = {
  name: "", description: "", price: "", brand: "",
  category: "lips", subcategory: "Lipstick", stock: "", image: "",
};

const DRAFT_KEY = "admin_product_draft";

/** Validates a single field; returns error string or empty string */
function validateField(name, value) {
  switch (name) {
    case "name":
      return value.trim().length < 2 ? "Name must be at least 2 characters" : "";
    case "brand":
      return value.trim().length < 1 ? "Brand is required" : "";
    case "description":
      return value.trim().length < 10 ? "Description must be at least 10 characters" : "";
    case "price":
      return isNaN(Number(value)) || Number(value) <= 0 ? "Price must be a positive number" : "";
    case "stock":
      return isNaN(Number(value)) || Number(value) < 0 ? "Stock must be 0 or more" : "";
    default:
      return "";
  }
}

/**
 * @param {{ onClose: () => void, onAdded: () => void, product?: object }} props
 * - If `product` is passed, the modal operates in edit mode (PUT).
 * - Otherwise it operates in add mode (POST) with draft persistence.
 */
export default function AddProductModal({ onClose, onAdded, product }) {
  const isEditMode = !!product;

  // Initialise form: edit → product data; add → saved draft or empty
  const [form, setForm] = useState(() => {
    if (isEditMode) return { ...EMPTY, ...product };
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      return saved ? JSON.parse(saved) : { ...EMPTY };
    } catch {
      return { ...EMPTY };
    }
  });

  // Per-field touched state for validation UI
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Persist draft to localStorage on every change (add mode only)
  useEffect(() => {
    if (!isEditMode) {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)); } catch { /* ignore */ }
    }
  }, [form, isEditMode]);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === "category") {
      setForm((f) => ({ ...f, category: value, subcategory: SUBCATEGORIES[value][0] }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
    setTouched((t) => ({ ...t, [name]: true }));
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  }

  /** Returns CSS border class for a field */
  function fieldClass(name) {
    if (!touched[name]) return "";
    return validateField(name, form[name]) ? styles.inputError : styles.inputValid;
  }

  function isFormValid() {
    const textFields = ["name", "brand", "description", "price", "stock"];
    return textFields.every((f) => validateField(f, form[f]) === "");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    // Mark all fields touched so errors show
    setTouched({ name: true, brand: true, description: true, price: true, stock: true });
    if (!isFormValid()) return;

    setLoading(true);
    setError("");

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    const url = isEditMode
      ? `/api/admin/products/${product._id}`
      : "/api/admin/products";
    const method = isEditMode ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      if (!isEditMode) {
        try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      }
      onAdded();
      onClose();
    } else {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{isEditMode ? "Edit Product" : "Add New Product"}</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Product Name</label>
              <input
                name="name" value={form.name}
                onChange={handleChange} onBlur={handleBlur}
                placeholder="Product name"
                className={fieldClass("name")}
              />
              {touched.name && validateField("name", form.name) && (
                <span className={styles.hint}>{validateField("name", form.name)}</span>
              )}
            </div>
            <div className={styles.field}>
              <label>Brand</label>
              <input
                name="brand" value={form.brand}
                onChange={handleChange} onBlur={handleBlur}
                placeholder="e.g. MAC, NYX"
                className={fieldClass("brand")}
              />
              {touched.brand && validateField("brand", form.brand) && (
                <span className={styles.hint}>{validateField("brand", form.brand)}</span>
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label>Description</label>
            <textarea
              name="description" value={form.description}
              onChange={handleChange} onBlur={handleBlur}
              placeholder="Product description (min 10 chars)"
              rows={3}
              className={fieldClass("description")}
            />
            {touched.description && validateField("description", form.description) && (
              <span className={styles.hint}>{validateField("description", form.description)}</span>
            )}
          </div>

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label>Subcategory</label>
              <select name="subcategory" value={form.subcategory} onChange={handleChange}>
                {SUBCATEGORIES[form.category].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Price ($)</label>
              <input
                name="price" type="number" step="0.01" min="0"
                value={form.price}
                onChange={handleChange} onBlur={handleBlur}
                placeholder="0.00"
                className={fieldClass("price")}
              />
              {touched.price && validateField("price", form.price) && (
                <span className={styles.hint}>{validateField("price", form.price)}</span>
              )}
            </div>
            <div className={styles.field}>
              <label>Stock</label>
              <input
                name="stock" type="number" min="0"
                value={form.stock}
                onChange={handleChange} onBlur={handleBlur}
                placeholder="0"
                className={fieldClass("stock")}
              />
              {touched.stock && validateField("stock", form.stock) && (
                <span className={styles.hint}>{validateField("stock", form.stock)}</span>
              )}
            </div>
          </div>

          {/* Image URL — optional, safe to leave blank */}
          <div className={styles.field}>
            <label>Image URL <span className={styles.optional}>(optional)</span></label>
            <input
              name="image" value={form.image}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? (isEditMode ? "Saving..." : "Adding...") : (isEditMode ? "Save Changes" : "Add Product")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
