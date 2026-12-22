"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/*
  12/21 푸터 B안 (레퍼런스 okgocorp.com 하단): Let's talk + ∞ 게이지.
  페이지 끝에서 더 내리면(휠 · 터치 · 아래 방향키) ∞ 선이 파랗게 그려지고, 다 그려지면 다음 페이지로 넘어감: 첫 화면 → About → Work (12/22). Work 다음은 Contact인데 아직 없어서 준비 중 팝업을 띄움 (12/23).
  스크롤을 멈추면 게이지가 다시 0으로 돌아감 (미영 님 요청).
*/

const PATH = "M60 30 C45 8 15 8 15 30 C15 52 45 52 60 30 C75 8 105 8 105 30 C105 52 75 52 60 30Z";
const NEED = 900; // 게이지를 채우는 데 필요한 스크롤 양(px)
const IDLE = 140; // 이만큼(ms) 입력이 없으면 0으로 돌아가기 시작
/* 12/22 휴대폰: 한 번에 밀 수 있는 거리가 짧아서 따로 정함. 손가락이 닿아 있는 동안은 줄지 않고, 떼면 잠깐 기다려 두 번에 나눠 밀어도 이어짐 */
const TOUCH_NEED = 280; // 손가락으로 밀어야 하는 거리(px)
const TOUCH_IDLE = 700; // 손을 뗀 뒤 0으로 돌아가기 시작할 때까지(ms)

/* to: 다 차면 갈 페이지, name: 그 페이지 이름, bare: 바로 위에 같은 링크가 있을 때 글자를 빼고 게이지만, soon: 아직 없는 페이지라 이동하지 않고 준비 중 팝업을 띄움 */
export default function FooterLoop({ to = "/about", name = "About", bare = false, soon = false }: { to?: string; name?: string; bare?: boolean; soon?: boolean }) {
  const router = useRouter();
  const line = useRef<SVGPathElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const fill = useRef<() => void>(() => {}); // soon 버튼을 누르면 게이지를 바로 채움
  const pop = useRef<HTMLDialogElement>(null);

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
    let touching = false;
    let idle = IDLE;

    const atEnd = (gap = 2) => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - gap;
    const paint = () => {
      path.style.strokeDashoffset = `${len * (1 - v)}`;
      if (pct.current) pct.current.textContent = `${Math.round(v * 100)}%`; // 12/22 ∞ 위 작은 퍼센트
    };

    let prev = performance.now();
    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - prev) / 1000); // 화면 갱신이 느려도 시간 기준으로 줄어듦
      prev = now;
      if (!busy && !touching && now - last > idle && v > 0) {
        v = Math.max(0, v - dt * (0.5 + v * 2.4)); // 가득 찬 상태에서 약 0.7초 만에 0으로 (ln(2.9÷0.5)÷2.4 ≈ 0.73초)
        paint();
      }
      raf = requestAnimationFrame(loop);
    };

    const goNext = () => {
      busy = true;
      if (soon) {
        pop.current?.showModal(); // 닫을 때까지 게이지는 가득 찬 채로 멈춤
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(to); return; }
      veilEl?.classList.add("is-on");
      timer = window.setTimeout(() => router.push(to), 350);
    };

    const push = (dy: number, need = NEED, wait = IDLE, gap = 2) => {
      if (busy || dy <= 0 || !atEnd(gap)) return;
      last = performance.now();
      idle = wait;
      v = Math.min(1, v + dy / need);
      paint();
      if (v >= 1) goNext();
    };

    const popEl = pop.current;
    const onClose = () => { busy = false; last = performance.now(); idle = IDLE; };
    popEl?.addEventListener("close", onClose);
    fill.current = () => { if (busy) return; v = 1; paint(); goNext(); };

    const onWheel = (e: WheelEvent) => push(e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY);
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; touching = true; };
    // 주소창이 접히고 펴지면 끝 위치가 조금 달라져서 8px까지는 끝으로 봄. 두 손가락 확대는 세지 않음
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      if (e.touches.length === 1) push(touchY - y, TOUCH_NEED, TOUCH_IDLE, 8);
      touchY = y;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length) { touchY = e.touches[0].clientY; return; }
      touching = false;
      last = performance.now();
    };
    const onKey = (e: KeyboardEvent) => { if (["ArrowDown", "PageDown", " "].includes(e.key)) push(120); };

    paint();
    raf = requestAnimationFrame(loop);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      popEl?.removeEventListener("close", onClose);
      veilEl?.classList.remove("is-on"); // 뒤로 가기로 돌아왔을 때 화면이 가려져 있지 않게
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [to, soon, router]);

  const gauge = (
    <>
      <span className="loop-pct" ref={pct} aria-hidden="true">0%</span>
      <svg viewBox="0 0 120 60" aria-hidden="true">
        <path d={PATH} className="loop-base" />
        <path d={PATH} className="loop-fill" ref={line} />
      </svg>
    </>
  );

  if (soon) {
    return (
      <>
        <button type="button" className="loop loop--soon" aria-label={`다음 페이지 ${name}, 준비 중`} onClick={() => fill.current()}>
          {gauge}
          <span className="loop-label">Next · {name}</span>
        </button>
        {/* 닫기 버튼 · Esc · 팝업 바깥을 누르면 닫힘 */}
        <dialog className="soon-pop" ref={pop} aria-labelledby="soon-pop-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
          <div className="soon-pop-in">
            <p className="soon-pop-name">{name}</p>
            <h2 id="soon-pop-title" className="soon-pop-title">준비 중이에요</h2>
            <button type="button" className="soon-pop-close" onClick={() => pop.current?.close()}>닫기</button>
          </div>
        </dialog>
      </>
    );
  }

  return (
    <>
      <Link className="loop" href={to} aria-label={`다음 페이지 ${name}`} aria-hidden={bare || undefined} tabIndex={bare ? -1 : undefined}>
        {gauge}
        {!bare && <span className="loop-label">Next · {name}</span>}
      </Link>
      <div className="loop-veil" ref={veil} aria-hidden="true" />
    </>
  );
}
