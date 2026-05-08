"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard/ProductCard";
import styles from "./products.module.css";

const CATEGORIES = ["all", "lips", "eyes", "face", "nails"];

function ProductsContent() {
  const searchParams = useSearchParams();

  // FIX: read category from URL so links like /products?category=lips work
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    searchParams.get("category") || "all"
  );
  const [maxPrice, setMaxPrice] = useState(100);

  // Update category if URL changes (e.g. user clicks CategoryNav links)
  useEffect(() => {
    const urlCategory = searchParams.get("category");
    if (urlCategory && CATEGORIES.includes(urlCategory)) {
      setCategory(urlCategory);
    }
  }, [searchParams]);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        let url = "/api/products?";
        if (category !== "all") url += `category=${category}&`;

        const res = await fetch(url);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [category]);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchPrice = p.price <= maxPrice;
    return matchSearch && matchPrice;
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Our Products</h1>
        <p className={styles.subtitle}>{filtered.length} products found</p>
      </div>

      <div className={styles.layout}>
        {/* Sidebar Filter */}
        <aside className={styles.sidebar}>
          <div className={styles.filterSection}>
            <h3>Categories</h3>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`${styles.catBtn} ${
                  category === cat ? styles.active : ""
                }`}
                onClick={() => setCategory(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          <div className={styles.filterSection}>
            <h3>Max Price: ${maxPrice}</h3>
            <input
              type="range"
              min={5}
              max={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className={styles.range}
            />
            <div className={styles.rangeLabels}>
              <span>$5</span>
              <span>$100</span>
            </div>
          </div>
        </aside>

        {/* Products Grid */}
        <div className={styles.main}>
          <div className={styles.searchBar}>
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {loading ? (
            <p className={styles.loading}>Loading...</p>
          ) : filtered.length === 0 ? (
            <p className={styles.empty}>No products found.</p>
          ) : (
            <div className={styles.grid}>
              {filtered.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "var(--black)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--light-gray)" }}>Loading...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
