"use client";
import { useEffect, useRef, useState } from "react";

/* 색 띠: 스크롤하면 왼쪽부터 펼쳐지고, 고른 칸이 넓어지며 설명이 나옴 (마우스 · 터치 · 키보드) */
export type Swatch = { name: string; hex: string; use: string; note: string; fg?: "dark" | "light" };
const rgb = (h: string) => [1, 3, 5].map((i, k) => "RGB"[k] + parseInt(h.slice(i, i + 2), 16)).join(" ");

export default function ColorBand({ items, main }: { items: Swatch[]; main: number }) {
  const [on, setOn] = useState(main);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, (innerHeight * 0.96 - el.getBoundingClientRect().top) / (innerHeight * 0.42)));
      el.style.setProperty("--open", String(1 - (1 - p) ** 2));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="cb" ref={box} onMouseLeave={() => setOn(main)}>
      {items.map((s, i) => (
        <button key={i} type="button" aria-expanded={i === on} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }} onFocus={() => setOn(i)} onClick={() => setOn(i)}
          style={{ background: s.hex, color: s.fg === "dark" ? "#0B1020" : "#fff", ["--i" as string]: i }}>
          <strong lang="en">{s.name}</strong>
          <span>{s.hex}</span>
          <span>{rgb(s.hex)}</span>
          <em><b>{s.use}</b><i><span>{s.note}</span></i></em>
        </button>
      ))}
    </div>
  );
}
