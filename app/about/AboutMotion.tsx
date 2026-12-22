"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { seg, type Key } from "../components/heroMotion";
import { mountFoilRibbon } from "../components/foilRibbon";

// 가운데에서 ∞가 뫼비우스 띠로 풀림 → 소개 제목 오른쪽(좁은 화면에서는 오른쪽 위)에 정착
const desktop: Key[] = [
  [0, 1, 0, 0, 0, 0],
  [0.56, 1, 0, 0, 0, 0],
  [0.97, 0.68, 0.24, -0.15, 0, 0],
  [1, 0.68, 0.24, -0.15, 0, 0],
];

const compact: Key[] = [
  [0, 1, 0, 0, 0, 0],
  [0.56, 1, 0, 0, 0, 0],
  [0.97, 0.5, 0.22, -0.33, 0, 0],
  [1, 0.5, 0.22, -0.33, 0, 0],
];

// 양쪽 연표가 같은 간격을 공유한다. 여러 번의 스크롤로 들어온 항목도 한 번에 하나씩만 시작한다.
function revealHistory(article: HTMLElement) {
  const items = article.querySelectorAll<HTMLElement>(
    ".ab-history .ab-heading, .ab-timeline li, .ab-earlier"
  );
  const waiting = new Set<HTMLElement>();
  let timer: number | undefined;

  function showNext() {
    timer = undefined;
    const [next] = [...waiting].sort(
      (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top
    );
    if (!next) return;

    waiting.delete(next);
    observer.unobserve(next);
    next.classList.replace("ab-pending", "ab-enter");
    timer = window.setTimeout(showNext, next.matches(".ab-heading") ? 420 : 620);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement;
      if (entry.isIntersecting) {
        waiting.add(el);
      } else {
        waiting.delete(el);
        // 빨리 지나친 항목이 화면 밖에서 순서를 기다리지 않도록 한다.
        if (entry.boundingClientRect.bottom <= 0) {
          observer.unobserve(el);
          el.classList.remove("ab-pending");
        }
      }
    }
    if (timer === undefined) showNext();
  }, { rootMargin: `0px 0px -${Math.min(144, innerHeight * 0.18)}px` });

  items.forEach(el => {
    el.classList.add("ab-pending");
    observer.observe(el);
  });
  return () => {
    window.clearTimeout(timer);
    observer.disconnect();
    items.forEach(el => el.classList.remove("ab-pending", "ab-enter"));
  };
}

export default function AboutMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const article = root.current!;
    const hero = article.querySelector<HTMLElement>(".ab-hero")!;
    const track = hero.querySelector<HTMLElement>(".ab-track")!;
    const canvas = hero.querySelector("canvas")!;
    const cue = hero.querySelector<HTMLAnchorElement>(".cue")!;
    const lines = hero.querySelectorAll<HTMLElement>(".ab-float span");
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;

    const start = () => {
      stop?.();
      if (media.matches) return;

      // 캔버스가 실제로 표시된 상태에서 첫 프레임의 크기를 잰다.
      hero.classList.add("is-moving");
      let lastExit = -1, exit = 0, narrow = false;

      const dispose = mountFoilRibbon(track, canvas, (p, w) => {
        narrow = w <= 900;
        exit = seg(p, 0.04, 0.22);
        // 띠가 풀리는 동안 문구가 한 줄씩 떠오르고, 소개글이 올라오기 전에 위로 빠진다
        const out = seg(p, 0.58, 0.7);
        lines.forEach((line, i) => {
          const rise = seg(p, 0.2 + i * 0.12, 0.34 + i * 0.12);
          line.style.opacity = String(rise * (1 - out));
          line.style.transform = `translateY(${(1 - rise) * 72 - out * 72}px)`;
        });
        if (exit !== lastExit) {
          hero.style.setProperty("--exit", String(exit));
          cue.hidden = exit === 1;
          lastExit = exit;
        }
        // 글자가 위에 놓이는 동안에는 띠를 살짝 어둡게
        const dim = 0.5 + 0.5 * Math.max(exit * (1 - seg(p, 0.2, 0.34)), seg(p, 0.6, 0.74));
        return { keys: narrow ? compact : desktop, dim };
      });
      if (!dispose) hero.classList.remove("is-moving");

      const stopHistory = revealHistory(article);
      const targets = article.querySelectorAll<HTMLElement>(
        ".ab-story > *, .ab-steps li, .ab-decisions .ab-heading, .ab-case, .ab-next"
      );
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter(e => e.isIntersecting || e.boundingClientRect.bottom < 0);
        visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        let delay = 0;
        for (const entry of visible) {
          const el = entry.target as HTMLElement;
          observer.unobserve(el);
          if (entry.isIntersecting) {
            el.style.setProperty("--delay", delay + "ms");
            el.classList.add("ab-enter");
            delay = Math.min(delay + 110, 440);
          }
          el.classList.remove("ab-pending");
        }
      }, { rootMargin: "0px 0px -56px" });

      targets.forEach(el => {
        el.classList.add("ab-pending");
        observer.observe(el);
      });

      stop = () => {
        dispose?.();
        stopHistory();
        cue.hidden = false;
        hero.classList.remove("is-moving");
        hero.style.removeProperty("--exit");
        observer.disconnect();
        targets.forEach(el => {
          el.classList.remove("ab-pending", "ab-enter");
          el.style.removeProperty("--delay");
        });
      };
    };

    start();
    media.addEventListener("change", start);
    return () => {
      media.removeEventListener("change", start);
      stop?.();
    };
  }, []);

  return <article ref={root} className="ab wrap">{children}</article>;
}
