"use client";

import { useState, useEffect } from "react";
import styles from "./CategoryManager.module.css";

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchCategories(); }, []);

  async function fetchCategories() {
    setLoading(true);
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName.trim() }),
    });
    if (res.ok) {
      setNewName("");
      fetchCategories();
    } else {
      const d = await res.json();
      setError(d.error || "Failed to create category");
    }
    setSaving(false);
  }

  async function handleUpdate(id) {
    if (!editName.trim()) return;
    setSaving(true);
    setError("");
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName.trim() }),
    });
    if (res.ok) {
      setEditId(null);
      setEditName("");
      fetchCategories();
    } else {
      const d = await res.json();
      setError(d.error || "Failed to update category");
    }
    setSaving(false);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    fetchCategories();
  }

  return (
    <div className={styles.wrapper}>
      <h3 className={styles.sectionTitle}>Category Management</h3>

      {/* Add form */}
      <form onSubmit={handleAdd} className={styles.addRow}>
        <input
          className={styles.input}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name…"
        />
        <button className={styles.addBtn} disabled={saving}>
          {saving ? "…" : "+ Add"}
        </button>
      </form>

      {error && <p className={styles.error}>{error}</p>}

      {loading ? (
        <p className={styles.loading}>Loading…</p>
      ) : (
        <ul className={styles.list}>
          {categories.map((cat) => (
            <li key={cat._id} className={styles.item}>
              {editId === cat._id ? (
                <>
                  <input
                    className={styles.input}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                  />
                  <button className={styles.saveBtn} onClick={() => handleUpdate(cat._id)} disabled={saving}>
                    Save
                  </button>
                  <button className={styles.cancelBtn} onClick={() => setEditId(null)}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span className={styles.catName}>{cat.name}</span>
                  <div className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => { setEditId(cat._id); setEditName(cat.name); }}>
                      Edit
                    </button>
                    <button className={styles.deleteBtn} onClick={() => handleDelete(cat._id)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
          {categories.length === 0 && (
            <li className={styles.empty}>No categories yet.</li>
          )}
        </ul>
      )}
    </div>
  );
}
