"use client";

import { useState } from "react";
import styles from "./Hero.module.css";

const slides = [
  {
    id: 1,
    title: "GLAMOUR PALETTE",
    subtitle: "YOUR BEAUTY DESTINATION",
    img: "/images/hero-model.png",
  },
  {
    id: 2,
    title: "FEEL CONFIDENT",
    subtitle: "EVERY DAY GLAMOUR",
    img: "https://i.pinimg.com/1200x/42/e5/bf/42e5bf913ea1a82edeff2986cbdc274a.jpg",
  },
  {
    id: 3,
    title: "NEW COLLECTION",
    subtitle: "DISCOVER YOUR LOOK",
    img: "https://i.pinimg.com/1200x/e0/a0/e1/e0a0e190590609d258055e0fd863dc41.jpg",
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((c) => (c === 0 ? slides.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === slides.length - 1 ? 0 : c + 1));

  return (
    <section className={styles.hero}>
      <img
        src={slides[current].img}
        alt="hero"
        className={styles.heroBg}
        style={{ objectPosition: slides[current].imgPosition }}
      />
      <div className={styles.heroOverlay} />

      <div className={styles.ghostText} aria-hidden="true">
        <span className={styles.ghostMakeup}>MAKEUP</span>
        <span className={styles.ghostGlamour}>GLAMOUR</span>
      </div>

      <div className={styles.heroContent}>
        <h1 className={styles.heroTitle}>{slides[current].title}</h1>
        <h2 className={styles.heroSubtitle}>{slides[current].subtitle}</h2>
        <div className={styles.heroBtns}>
          <button className={styles.btnOutline}>Find Your Skin Tone Here! (COMING SOON)</button>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.dots}>
          {slides.map((_, i) => (
            <span
              key={i}
              className={`${styles.dot} ${i === current ? styles.activeDot : ""}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
        <div className={styles.arrows}>
          <button className={styles.arrow} onClick={prev}>‹</button>
          <button className={styles.arrow} onClick={next}>›</button>
        </div>
      </div>
    </section>
  );
}