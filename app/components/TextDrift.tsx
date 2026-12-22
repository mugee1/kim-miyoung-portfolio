"use client";
import { useEffect, useRef } from "react";

/* 상세 페이지 글자 반응 (12/22 D안). 큰 글자는 아래에서 떠오르며 모이고, 설명글은 낱말 순서로 밝아짐.
   화면 위로 지나가면 먼저 나온 낱말부터 어두워짐. 구분선은 스크롤한 만큼 그어지고, 이미지는 큰 글자처럼 떠오름. 움직임 줄이기면 아무것도 하지 않음 */
const HEADS = ".dt-intro h1, .sd-state p, .sd-head h2, .sd-dec h2";
const BLOCKS = ".dt-intro p, .dt-facts > div, .sd-head p, .sd h3, .sd-rows li, .sd-big > div, .sd-note, .sd-credit, .sd-lead, .sd-type > div, .dt-text dl > div, .dt table tr, .dt-dec > ul > li";

/* 글을 낱말(필요하면 글자)로 나눔. 줄바꿈과 띄어쓰기는 그대로 둠 */
function split(el: HTMLElement, letters: boolean) {
  if (el.querySelector(".tm-w")) return;
  const texts: Text[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) texts.push(walk.currentNode as Text);
  if (letters) el.setAttribute("aria-label", el.innerText.replace(/\s+/g, " "));
  let i = 0;
  for (const t of texts) {
    const out = document.createDocumentFragment();
    for (const part of (t.nodeValue ?? "").split(/([ \t\r\n]+)/)) {
      if (!part) continue;
      if (/^[ \t\r\n]+$/.test(part)) { out.append(part); continue; }
      const w = document.createElement("span");
      w.className = "tm-w";
      for (const piece of letters ? Array.from(part) : [part]) {
        const s = document.createElement("span");
        s.className = "tm-i";
        s.textContent = piece;
        s.style.setProperty("--i", String(i));
        s.style.setProperty("--x", (Math.sin(i * 12.9 + 1) * 0.9).toFixed(2));
        s.style.setProperty("--y", (Math.cos(i * 7.7 + 2) * 0.7).toFixed(2));
        w.append(s);
        i++;
      }
      out.append(w);
    }
    t.replaceWith(out);
  }
}

/* 낱말마다 화면에서의 높이로 계산. 왼쪽 낱말이 먼저 나타나고 먼저 어두워짐 */
type Piece = { s: HTMLElement; dy: number; dx: number; x: number; y: number; last: string };
function drift(root: HTMLElement, heads: HTMLElement[], blocks: HTMLElement[]) {
  const numbers = [...root.querySelectorAll<HTMLElement>(".sd-big dd")];
  const labels = [...root.querySelectorAll<HTMLElement>(".sd-big dt")];
  const items = [...heads, ...numbers, ...blocks.filter((b) => !b.matches(".sd-big > div")), ...labels].map((el) => {
    const big = heads.includes(el) || numbers.includes(el);
    split(el, /^H[1-6]$/.test(el.tagName) && big);
    const pieces: Piece[] = [...el.querySelectorAll<HTMLElement>(".tm-i")].map((s) => ({ s, dy: 0, dx: 0, x: Number(s.style.getPropertyValue("--x")), y: Number(s.style.getPropertyValue("--y")), last: "" }));
    return { el, big, pieces };
  });
  const measure = () => {
    for (const { el, pieces } of items) {
      const box = el.getBoundingClientRect();
      for (const p of pieces) {
        const w = p.s.parentElement as HTMLElement, b = w.getBoundingClientRect();
        p.dy = b.top - box.top;
        p.dx = Math.min(1, (b.left - box.left + (b.width * [...w.children].indexOf(p.s)) / w.children.length) / innerWidth);
      }
    }
  };
  let raf = 0;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const draw = () => {
    raf = 0;
    const vh = innerHeight, end = scrollY + vh >= document.documentElement.scrollHeight - 4;
    const boxes = items.map(({ el }) => el.getBoundingClientRect());
    items.forEach(({ big, pieces }, k) => {
      if (boxes[k].bottom < -vh * 0.4 || boxes[k].top > vh * 1.4) return;
      for (const p of pieces) {
        const at = (boxes[k].top + p.dy) / vh + p.dx * (big ? 0.13 : 0.08);
        const go = end ? 1 : clamp((0.98 - at) / (big ? 0.32 : 0.24)), e = 1 - (1 - go) ** 3;
        const out = clamp((at - 0.04) / 0.16);
        const key = `${go.toFixed(3)}|${out.toFixed(3)}`;
        if (key === p.last) continue;
        p.last = key;
        const off = 1 - e;
        p.s.style.opacity = (go * (0.14 + 0.86 * out)).toFixed(3);
        p.s.style.transform = off < 0.002 ? "none" : big ? `translate(${(p.x * 0.7 * off).toFixed(3)}em, ${((0.95 + p.y * 0.5) * off).toFixed(3)}em)` : `translateY(${(0.9 * off).toFixed(3)}em)`;
        if (big) p.s.style.filter = off < 0.002 ? "none" : `blur(${(9 * off).toFixed(1)}px)`;
      }
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const again = () => { measure(); ask(); };
  again();
  const ro = new ResizeObserver(again);
  ro.observe(root);
  /* 글꼴이 늦게 오면 줄이 바뀌므로 다시 잼 */
  document.fonts.addEventListener("loadingdone", again);
  addEventListener("scroll", ask, { passive: true });
  return () => { document.fonts.removeEventListener("loadingdone", again); ro.disconnect(); removeEventListener("scroll", ask); cancelAnimationFrame(raf); };
}

/* 구분선: 스크롤한 만큼 왼쪽에서 오른쪽으로 그어짐. 한 번 다 그은 자리는 올릴 때만 되감김 */
const LINES = ".dt-facts > div, .sd-big > div, .sd-rows li, .sd-type, .dt-dec tr";
function drawLines(root: HTMLElement) {
  const rows = [...root.querySelectorAll<HTMLElement>(LINES)].map((el) => ({ el, last: "" }));
  let raf = 0;
  const paint = () => {
    raf = 0;
    const vh = innerHeight, end = scrollY + vh >= document.documentElement.scrollHeight - 4;
    const boxes = rows.map(({ el }) => el.getBoundingClientRect());
    rows.forEach((row, k) => {
      const at = [boxes[k].top, boxes[k].bottom].map((y) => (end ? 1 : Math.min(1, Math.max(0, (0.98 - y / vh) / 0.42))).toFixed(4));
      const key = at.join();
      if (key === row.last) return;
      row.last = key;
      at.forEach((v, i) => { row.el.style.setProperty(`--l${i}`, v); row.el.style.setProperty(`--t${i}`, (0.16 + 0.74 * Math.sqrt(1 - Number(v))).toFixed(3)); });
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
  ask();
  const ro = new ResizeObserver(ask);
  ro.observe(root);
  addEventListener("scroll", ask, { passive: true });
  return () => { ro.disconnect(); removeEventListener("scroll", ask); cancelAnimationFrame(raf); };
}

/* 이미지: 큰 글자와 같은 움직임. 흐릿하게 아래에서 떠오르며 선명해지고, 화면 위로 나갈 때 어두워짐. 이름 글자도 함께 움직임.
   나란히 있으면 왼쪽이 먼저, 오른쪽이 뒤따라옴(GAP이 클수록 간격이 벌어짐) */
const PICS = ".dt-intro > img, .sd-themes figure, .sd-screens figure, .sd-kit figure, .dt-shots figure";
const RISE = 72, GAP = 0.32;
function showPics(root: HTMLElement) {
  const pics = [...root.querySelectorAll<HTMLElement>(PICS)].map((el) => ({ el, now: 0, last: "" }));
  let raf = 0;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const paint = () => {
    raf = 0;
    const vh = innerHeight, end = scrollY + vh >= document.documentElement.scrollHeight - 4;
    const boxes = pics.map(({ el }) => el.getBoundingClientRect());
    pics.forEach((p, k) => {
      const at = (boxes[k].top - p.now) / vh + clamp(boxes[k].left / innerWidth) * GAP;
      const go = end ? 1 : clamp((0.98 - at) / 0.32), off = (1 - go) ** 3;
      const out = clamp(((boxes[k].bottom - p.now) / vh - 0.04) / 0.16);
      const key = `${go.toFixed(3)}|${out.toFixed(3)}`;
      if (key === p.last) return;
      p.last = key;
      p.now = off < 0.002 ? 0 : RISE * off;
      p.el.style.opacity = (go * (0.14 + 0.86 * out)).toFixed(3);
      p.el.style.translate = p.now ? `0 ${p.now.toFixed(1)}px` : "none";
      p.el.style.filter = p.now ? `blur(${(9 * off).toFixed(1)}px)` : "none";
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
  paint();
  const ro = new ResizeObserver(ask);
  ro.observe(root);
  addEventListener("scroll", ask, { passive: true });
  return () => { ro.disconnect(); removeEventListener("scroll", ask); cancelAnimationFrame(raf); };
}

/* 상세 페이지의 article(.dt) 안에 넣어 씀 */
export default function TextDrift() {
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = mark.current?.closest<HTMLElement>(".dt");
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.dataset.tm = "drift";
    const stopLines = drawLines(root), stopPics = showPics(root);
    const stopText = drift(root, [...root.querySelectorAll<HTMLElement>(HEADS)], [...root.querySelectorAll<HTMLElement>(BLOCKS)]);
    return () => { stopLines(); stopPics(); stopText(); };
  }, []);
  return <span ref={mark} hidden />;
}
