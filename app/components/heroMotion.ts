import { T_END, createHeroField, density, type DotField, type View } from "./heroField";
import { createDotPainter } from "./dotPainter";

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
export const seg = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));

export type Key = [p: number, s: number, x: number, y: number, rx: number, ry: number];

export function viewAt(p: number, keys: Key[], w: number, h: number): View {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const t = smooth(clamp((p - a[0]) / (b[0] - a[0])));
  const L = (k: number) => a[k] + (b[k] - a[k]) * t;
  return { s: L(1), x: L(2) * w, y: L(3) * h, rx: L(4), ry: L(5) };
}

/*
  랜딩과 About은 같은 입자, 반응, 시간축을 쓰고 화면별로 카메라와 글자만 바꾼다.
  반응 (12/22): 마우스 쪽으로 기울고 주변 점이 밝아지며 밀림 · 누르면 물결 · 빨리 스크롤하면 흐름이 빨라짐
*/
const WAVE = { speed: 620, width: 90, life: 1.5, push: 26 };
export function mountHeroMotion(
  tr: HTMLElement,
  cv: HTMLCanvasElement,
  compose: (progress: number, width: number, height: number) => View,
  initialShape: "scatter" | "loop" = "scatter",
  customField?: DotField,
) {
  const painter = createDotPainter(cv);
  if (!painter) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const field: DotField = customField ?? createHeroField(reduce, ...density(innerWidth < 760));
  const N = field.sx.length;
  const dense = N > 2500;
  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; painter.resize(w, h, dpr);
    field.resize(w, h);
  };
  resize();
  addEventListener("resize", resize);

  const ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  let mx = -9999, my = -9999, lmx = -9999, lmy = -9999;
  const onMove = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; };
  const onLeave = () => { mx = my = lmx = lmy = -9999; };
  const waves: { x: number; y: number; age: number }[] = [];
  const wave = (x: number, y: number) => { if (waves.length > 3) waves.shift(); waves.push({ x, y, age: 0 }); };
  const onClick = (e: MouseEvent) => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    // 키보드로 누른 링크(detail 0)는 자리가 없으므로 제외
    if (!reduce && e.detail && x >= 0 && x <= w && y >= 0 && y <= h) wave(x, y);
  };
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("click", onClick);
  document.addEventListener("pointerleave", onLeave);

  const data = new Float32Array(N * 4);
  let tiltX = 0, tiltY = 0, rush = 0, lastTop: number | null = null;
  const step = dense && !painter.fast ? 3 : 1; // 그래픽 카드를 못 쓰는 기기에서는 점을 덜 그린다
  let T = 0, last = performance.now(), raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const r = tr.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight || !w || !h) { lastTop = null; return; }
    // 스크롤이 빠를수록 띠의 흐름도 빨라졌다가 서서히 돌아온다
    const speedY = lastTop === null || !dt ? 0 : Math.abs(r.top - lastTop) / dt;
    lastTop = r.top;
    rush += (Math.min(3.5, speedY / 700) - rush) * Math.min(1, dt * 4);
    T += reduce ? 0 : dt * (1 + rush);
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight));

    const view = compose(p, w, h);
    const over = !reduce && mx >= 0 && mx <= w && my >= 0 && my <= h;
    const ease = Math.min(1, dt * 3.5);
    tiltY += ((over ? mx / w - 0.5 : 0) - tiltY) * ease;
    tiltX += ((over ? my / h - 0.5 : 0) - tiltX) * ease;
    view.ry -= tiltY * 0.55; view.rx += tiltX * 0.4;
    // 모양만 마지막 단계로 고정하고 띠의 흐름과 회전은 시간에 맞춰 계속 진행한다.
    const shapeTime = reduce || initialShape === "loop" ? T_END : Math.max(T, clamp(p / 0.08) * T_END);
    field.update(shapeTime, T, view);

    const speed = lmx > -9000 ? Math.min(Math.hypot(mx - lmx, my - lmy), 60) : 0;
    lmx = mx; lmy = my;
    const RAD = w < 760 ? 80 : 120;
    const grow = view.s < 1 ? view.s : Math.min(dense ? 1.35 : 1.8, Math.sqrt(view.s));
    const base = dense ? 0.5 : 0.75, gain = dense ? 0.95 : 1.1;
    if (field.ping) { if (!reduce) wave(field.ping.x, field.ping.y); field.ping = null; }
    for (const q of waves) q.age += dt;
    while (waves.length && waves[0].age > WAVE.life) waves.shift();

    let count = 0;
    for (let i = 0; i < N; i += step) {
      const sx = field.sx[i], sy = field.sy[i];
      let light = field.glow ? field.glow[i] : 0;
      if (!reduce && mx > -9000) {
        const dx = sx + ox[i] - mx, dy = sy + oy[i] - my;
        if (Math.abs(dx) < RAD && Math.abs(dy) < RAD) {
          const d = Math.hypot(dx, dy);
          if (d < RAD && d > 0.1) {
            const near = 1 - d / RAD, fo = near * (0.6 + speed * 0.09);
            vx[i] += (dx / d) * fo; vy[i] += (dy / d) * fo - fo * 0.9;
            light += near * 0.6;
          }
        }
      }
      vx[i] += -ox[i] * 0.05; vy[i] += -oy[i] * 0.05; vx[i] *= 0.88; vy[i] *= 0.88; ox[i] += vx[i]; oy[i] += vy[i];
      let fx = sx + ox[i], fy = sy + oy[i];
      for (const q of waves) {
        const dx = sx - q.x, dy = sy - q.y, d = Math.hypot(dx, dy) || 1, off = Math.abs(d - q.age * WAVE.speed);
        if (off < WAVE.width) {
          const f = (0.5 + Math.cos((off / WAVE.width) * Math.PI) / 2) * (1 - q.age / WAVE.life);
          fx += (dx / d) * f * WAVE.push; fy += (dy / d) * f * WAVE.push; light += f * 0.8;
        }
      }
      if (fx < -8 || fx > w + 8 || fy < -8 || fy > h + 8) continue;
      const kick = Math.min(Math.hypot(vx[i], vy[i]) * 0.12, 1.6);
      const level = Math.max(0, Math.min(1, field.depth[i] + light + (kick > 0.2 ? 0.4 : 0)));
      data[count++] = fx; data[count++] = fy;
      data[count++] = (base + level * gain) * field.pf[i] * grow * (1 + kick * 0.35);
      data[count++] = 0.14 + level * 0.84;
    }
    painter.draw(data, count / 4, field.lamp, T);
  };

  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", onMove);
    removeEventListener("click", onClick);
    painter.dispose();
    document.removeEventListener("pointerleave", onLeave);
  };
}
