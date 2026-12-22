"use client";

import { useEffect } from "react";

/* [data-p] 섹션이 지나간 만큼 --p(0→1)를 넣음. 상세 페이지 첫 영상이 80%로 줄어드는 데 씀 */
export default function ScrollVars() {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-p]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const p = -r.top / Math.max(1, r.height - innerHeight);
        el.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
      }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
