"use client";

import { useEffect } from "react";

/*
  프로젝트 섹션 움직임 (회의록_컨셉.md 11회차: B+C)
  B: 첫 프로젝트는 작은 카드로 시작해 스크롤하면 화면 끝까지 커짐 → 다 커지면 글이 나타남
  C: 다음 프로젝트가 아래에서 올라와 위에 쌓임 (첫 프로젝트는 살짝 작아지며 뒤로)
  .case-grow 에 --p(커짐 0→1), --q(덮임 0→1) 를 넣어 줌. 화면 밖 영상은 멈춤.
*/
export default function CaseScroll() {
  useEffect(() => {
    const grow = document.querySelector<HTMLElement>(".case-grow");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const clamp = (t: number) => Math.max(0, Math.min(1, t));
    const update = () => {
      raf = 0;
      if (!grow) return;
      const H = innerHeight;
      const t = -grow.getBoundingClientRect().top;
      const p = reduce ? 1 : clamp(t / (H * 0.8));
      const q = reduce ? 0 : clamp((t - H) / H);
      grow.style.setProperty("--p", p.toFixed(3));
      grow.style.setProperty("--q", q.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);

    // 웨어아유는 상세와 같은 ReelVideo가 직접 재생과 정지를 관리한다.
    const media = document.querySelectorAll(".case-grow video, .ubora-mockup");
    const threshold = 0.2;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target;
        if (!(v instanceof HTMLVideoElement)) {
          v.classList.toggle("is-visible", e.intersectionRatio >= threshold);
          continue;
        }
        if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause();
      }
    }, { threshold });
    media.forEach((item) => io.observe(item));

    return () => {
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf); io.disconnect();
    };
  }, []);
  return null;
}
