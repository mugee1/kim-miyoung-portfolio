"use client";

import { useEffect, useRef } from "react";
import { mountFoilRibbon, type Shot } from "./foilRibbon";
import { mountHeroMotion, seg, viewAt, type Key } from "./heroMotion";

/*
  본 페이지 첫 화면 → 소개 (12/21 /lab/flow 시안을 그대로 반영, 레퍼런스 okgocorp.com 메인)
  첫 화면(흩어짐 → 구 → ∞) → ∞가 화면 가득 가까워짐 → ∞ 위에 큰 영문 → 위로 올라가며 사라짐
  → ∞가 왼쪽으로, 오른쪽에 나에 대한 설명 → 마지막: 왼쪽 영문 + 오른쪽 About 버튼 → 프로젝트 섹션
  문구: 12/23 "상대의 자리에서" (brand.md v2.0). 상단 바 About은 /about 페이지로 감 (12/23), #about은 첫 화면의 아래로 안내(SCROLL)만 씀
*/
const LINE = "I DESIGN FROM YOUR SIDE.";

// 스크롤 위치(0~1)별 ∞의 크기 · 위치 · 기울기. x, y는 화면 폭 · 높이 비율
const KEYS: Key[] = [
  [0.0, 1.0, 0, 0, 0, 0],
  [0.14, 2.7, 0, 0.04, 0.35, 0.05], // 오브젝트 위주: 화면 가득 가까이
  [0.42, 2.7, 0, 0.04, 0.35, 0.3], //  (큰 영문이 떴다가 위로 사라지는 동안 천천히 돔)
  [0.54, 1.1, -0.27, 0, 0.1, 0.15], // ∞는 왼쪽, 오른쪽에 설명
  [0.74, 1.1, -0.27, 0, 0.1, 0.25],
  [0.86, 1.05, 0, -0.02, 0, 0], // 마지막: 가운데, 왼쪽 영문 + 오른쪽 About
  [1.0, 1.05, 0, -0.02, 0, 0.05],
];
// 휴대폰: 옆으로 비킬 자리가 없어서, 설명 · 마지막 글자가 나올 때 ∞를 위로 올림
const MOBILE_KEYS: Key[] = KEYS.map(([p, s, , y, rx, ry]) => [p, Math.min(s, 2.2), 0, p >= 0.54 ? -0.17 : y, rx, ry]);

/*
  여는 장면 (12/23 "은박에서 물러나기"): 은박을 화면 가득 가까이 보다가 물러나면 둥근 은박 → 문장 → ∞
  첫 접속에만(Splash.tsx가 정함). 누르거나 스크롤하면 빨리 감는다
*/
const HOLD = 0.3, BACK = 2.7;
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
function opening(): (o: number, w: number, h: number) => Shot {
  const root = document.documentElement;
  let shown = false, speed = 1;
  addEventListener("splash-skip", () => { speed = 6; }, { once: true });
  return (o, w, h) => {
    if (!shown && o > BACK - 0.55) { shown = true; dispatchEvent(new Event("splash-text")); }
    if (root.dataset.splash !== "on" && !shown) speed = 6; // 기다리다 글자가 먼저 나온 경우
    const k = ease(seg(o, HOLD, BACK)), ball = Math.min(w * (w < 760 ? 0.235 : 0.2), h * 0.3);
    const far = Math.max(2.9, (Math.hypot(w, h) / 2 / ball) * 0.86); // 은박이 화면을 채우는 거리
    return { zoom: far ** (1 - k), light: 0.3 * (1 - seg(o, BACK - 0.9, BACK + 0.3)), air: 0.5 + 0.5 * k, fade: seg(o, 0, 0.45), wait: BACK + 0.9, speed: o < BACK ? speed : 1 };
  };
}

export default function HeroFlow() {
  const track = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEl = heroRef.current!, descEl = descRef.current!, endEl = endRef.current!;
    const lines = Array.from(bigRef.current!.querySelectorAll<HTMLElement>("span"));

    const set = (el: HTMLElement, o: number, y: number) => {
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0, ${y}px, 0)`;
      el.style.visibility = o < 0.01 ? "hidden" : "visible";
    };

    const words = (p: number) => {
      // 글자 층
      set(heroEl, 1 - seg(p, 0.02, 0.1), -seg(p, 0.02, 0.1) * 60);
      lines.forEach((el, i) => {
        const inn = seg(p, 0.13 + i * 0.03, 0.22 + i * 0.03), out = seg(p, 0.31 + i * 0.025, 0.41 + i * 0.025);
        set(el, inn * (1 - out), (1 - inn) * 80 - out * 160); // 아래에서 올라와 → 위로 올라가며 사라짐
      });
      const dIn = seg(p, 0.48, 0.56), dOut = seg(p, 0.7, 0.76);
      set(descEl, dIn * (1 - dOut), (1 - dIn) * 40 - dOut * 40);
      const eIn = seg(p, 0.82, 0.9);
      set(endEl, eIn, (1 - eIn) * 40);

    };
    const keysOf = (w: number) => w <= 1240 ? MOBILE_KEYS : KEYS;
    const open = document.documentElement.dataset.splash === "on" ? opening() : undefined;
    const foil = mountFoilRibbon(track.current!, cvRef.current!, (p, w) => {
      words(p);
      // 글자가 위에 놓이는 장면에서는 은박을 어둡게, 설명이 옆으로 비킬 때는 밝게
      return { keys: keysOf(w), dim: -0.4 + 0.35 * seg(p, 0.04, 0.12) + 0.95 * seg(p, 0.44, 0.52) - 0.4 * seg(p, 0.76, 0.86) };
    }, true, open);
    if (foil) return foil;
    // 은박을 그릴 수 없는 기기는 예전 점으로, 여는 장면 없이 바로
    dispatchEvent(new Event("splash-text"));
    return mountHeroMotion(track.current!, cvRef.current!, (p, w, h) => { words(p); return viewAt(p, keysOf(w), w, h); });
  }, []);

  return (
    <div ref={track} className="fl-track">
        {/* 상단 바 About 연결 자리: 오른쪽 설명이 나오는 지점부터 끝까지 */}
        <div id="about" className="fl-about-mark" aria-hidden="true" />
        <div className="fl-stage">
          <canvas ref={cvRef} className="fl-canvas" aria-hidden="true" />

          {/* 1. 첫 화면 */}
          <div ref={heroRef} className="fl-hero">
            <h1 className="sr-only">{LINE}</h1>
            <div className="marquee" aria-hidden="true">
              <div className="marquee-track"><span>{LINE}</span><span>{LINE}</span><span>{LINE}</span></div>
            </div>
            <div className="hero-foot">
              <p className="hero-copy">
                <span>Product Designer 김미영입니다.</span>
                <span>사용하기 쉽고 구현하기 좋은 화면을 위해</span>
                <span>상대의 자리에서 한 번 더 봅니다.</span>
              </p>
              <a className="cue" href="#about">SCROLL TO EXPLORE <i aria-hidden="true">↓</i></a>
            </div>
          </div>

          {/* 2. ∞ 위 큰 영문 → 위로 올라가며 사라짐 */}
          <h2 ref={bigRef} className="fl-big">
            <span>Seen from</span>
            <span>every side.</span>
          </h2>

          {/* 3. 오른쪽: 나에 대한 설명 */}
          <div ref={descRef} className="fl-desc">
            <p className="fl-desc-main"><span>테스트로 사용자의 반응을 확인하고,</span><span>디자인 시스템으로 팀의 기준을 맞춥니다.</span></p>
          </div>

          {/* 4. 마지막: 왼쪽 영문 + 오른쪽 About */}
          <div ref={endRef} className="fl-end">
            <p className="fl-end-en">Who’s on<br />this side?</p>
            {/* 연결 대상은 나중에 정함: About 상세 페이지 or 이력서 (회의록 3회차) */}
            <a className="btn" href="/about">About me <i aria-hidden="true">→</i></a>
          </div>
        </div>
    </div>
  );
}
