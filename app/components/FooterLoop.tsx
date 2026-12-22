"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/*
  12/21 푸터 B안 (레퍼런스 okgocorp.com 하단): Let's talk + ∞ 게이지.
  페이지 끝에서 더 내리면(휠 · 터치 · 아래 방향키) ∞ 선이 파랗게 그려지고, 다 그려지면 다음 페이지로 넘어감: 첫 화면 · Work → About → Work (12/22).
  스크롤을 멈추면 게이지가 다시 0으로 돌아감 (미영 님 요청).
*/

const PATH = "M60 30 C45 8 15 8 15 30 C15 52 45 52 60 30 C75 8 105 8 105 30 C105 52 75 52 60 30Z";
const NEED = 900; // 게이지를 채우는 데 필요한 스크롤 양(px)
const IDLE = 140; // 이만큼(ms) 입력이 없으면 0으로 돌아가기 시작

/* to: 다 차면 갈 페이지, name: 그 페이지 이름, bare: 바로 위에 같은 링크가 있을 때 글자를 빼고 게이지만 */
export default function FooterLoop({ to = "/about", name = "About", bare = false }: { to?: string; name?: string; bare?: boolean }) {
  const router = useRouter();
  const line = useRef<SVGPathElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const path = line.current;
    if (!path) return;
    const veilEl = veil.current;
    let timer = 0;
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    let v = 0;
    let last = 0;
    let busy = false;
    let raf = 0;
    let touchY = 0;

    const atEnd = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const paint = () => {
      path.style.strokeDashoffset = `${len * (1 - v)}`;
      if (pct.current) pct.current.textContent = `${Math.round(v * 100)}%`; // 12/22 ∞ 위 작은 퍼센트
    };

    let prev = performance.now();
    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - prev) / 1000); // 화면 갱신이 느려도 시간 기준으로 줄어듦
      prev = now;
      if (!busy && now - last > IDLE && v > 0) {
        v = Math.max(0, v - dt * (0.5 + v * 2.4)); // 가득 찬 상태에서 약 0.7초 만에 0으로 (ln(2.9÷0.5)÷2.4 ≈ 0.73초)
        paint();
      }
      raf = requestAnimationFrame(loop);
    };

    const goNext = () => {
      busy = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(to); return; }
      veilEl?.classList.add("is-on");
      timer = window.setTimeout(() => router.push(to), 350);
    };

    const push = (dy: number) => {
      if (busy || dy <= 0 || !atEnd()) return;
      last = performance.now();
      v = Math.min(1, v + dy / NEED);
      paint();
      if (v >= 1) goNext();
    };

    const onWheel = (e: WheelEvent) => push(e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY);
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => { const y = e.touches[0].clientY; push((touchY - y) * 1.6); touchY = y; };
    const onKey = (e: KeyboardEvent) => { if (["ArrowDown", "PageDown", " "].includes(e.key)) push(120); };

    paint();
    raf = requestAnimationFrame(loop);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      veilEl?.classList.remove("is-on"); // 뒤로 가기로 돌아왔을 때 화면이 가려져 있지 않게
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [to, router]);

  return (
    <>
      <Link className="loop" href={to} aria-label={`다음 페이지 ${name}`} aria-hidden={bare || undefined} tabIndex={bare ? -1 : undefined}>
        <span className="loop-pct" ref={pct} aria-hidden="true">0%</span>
        <svg viewBox="0 0 120 60" aria-hidden="true">
          <path d={PATH} className="loop-base" />
          <path d={PATH} className="loop-fill" ref={line} />
        </svg>
        {!bare && <span className="loop-label">Next · {name}</span>}
      </Link>
      <div className="loop-veil" ref={veil} aria-hidden="true" />
    </>
  );
}
