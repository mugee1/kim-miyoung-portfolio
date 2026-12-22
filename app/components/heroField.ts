/*
  첫 화면 점 움직임의 모양 계산 (본 페이지 HeroFlow · 시안 /lab/hero · /lab/flow 같이 씀)
  흩어진 점 → 구 → 인피니트(∞), ∞에서 멈춘 채 계속 흐르며 울룩불룩 (12/21 미영 님 요청, 키캡은 12/21에 뺌)
  점 개수는 화면에 맞춰 정함 (12/22 더 빼곡하게): PC 약 15,000개 · 휴대폰 약 4,800개. N은 예전 시안(/lab)이 쓰는 기본 개수
*/
export const N = 1950;
// 관 둘레의 줄 수 × 한 줄의 점 수. 랜딩은 확대해도 촘촘하게 줄을 많이, About은 펴진 띠에서 간격이 고르게
export const density = (small: boolean): [lines: number, perLine: number] => small ? [28, 170] : [64, 240];
export const ribbonDensity = (small: boolean): [lines: number, perLine: number] => small ? [24, 200] : [40, 380];
export const PHASES = ["흩어짐", "구", "인피니트"] as const;
// 각 모양으로 바뀌기 시작하는 시각(초)과 바뀌는 데 걸리는 시간. 접속하자마자 스크롤해도 바뀌는 걸 보게 빠르게 (약 4초면 ∞)
export const STARTS = [0, 0.6, 2.6];
export const MORPH = 1.4;
const LAST = STARTS.length - 1;
export const T_END = STARTS[LAST] + MORPH;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
// 점 하나하나는 부드럽게 출발 · 도착 (갑자기 툭 튀지 않게)
const soft = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

type Shape = { x: Float32Array; y: Float32Array; z: Float32Array; tx: Float32Array; ty: Float32Array; tz: Float32Array };
const mk = (n: number): Shape => ({
  x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n),
  tx: new Float32Array(n), ty: new Float32Array(n), tz: new Float32Array(n),
});

// 자리 순서를 x 기준으로 맞춰서 모양이 바뀔 때 점선이 옆으로 쓸려 가듯 이동
function sortByX(s: Shape) {
  const n = s.x.length;
  const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => s.x[a] - s.x[b]);
  const o = mk(n);
  idx.forEach((j, i) => {
    o.x[i] = s.x[j]; o.y[i] = s.y[j]; o.z[i] = s.z[j];
    o.tx[i] = s.tx[j]; o.ty[i] = s.ty[j]; o.tz[i] = s.tz[j];
  });
  return o;
}

function sphere(n: number): Shape {
  const s = mk(n);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), ph = i * 2.399963;
    s.x[i] = Math.cos(ph) * r * 1.05; s.y[i] = y * 1.05; s.z[i] = Math.sin(ph) * r * 1.05;
    s.tx[i] = -Math.sin(ph); s.ty[i] = 0; s.tz[i] = Math.cos(ph); // 위도 방향 → 가로 줄무늬
  }
  return sortByX(s);
}

// ∞ 곡선 (버나드 렘니스케이트)
const lemX = (t: number) => (1.45 * Math.cos(t)) / (1 + Math.sin(t) ** 2);
const lemY = (t: number) => (1.45 * Math.sin(t) * Math.cos(t)) / (1 + Math.sin(t) ** 2);
// 띠를 따라 흐르는 빛: 한 바퀴에 두 줄기
export const lightAt = (u: number, t: number) => Math.max(0, Math.cos(u - t * 0.7)) ** 14 + 0.6 * Math.max(0, Math.cos(u - t * 0.7 + 2.6)) ** 24;

export type View = { s: number; x: number; y: number; rx: number; ry: number };
const NO_VIEW: View = { s: 1, x: 0, y: 0, rx: 0, ry: 0 };
export type HeroField = ReturnType<typeof createHeroField>;
// 움직임 엔진(heroMotion)이 그리는 점. glow = 더 밝힐 정도(-1~1), ping = 물결을 한 번 일으킬 자리
export type DotField = Pick<HeroField, "sx" | "sy" | "pf" | "depth" | "resize" | "update"> & {
  glow?: Float32Array;
  ping?: { x: number; y: number } | null;
  lamp?: { x: number; y: number; r: number; on: number }; // 점에 색 빛을 비추는 구슬
};

export function createHeroField(reduce: boolean, V = 15, U = 130) {
  const N = V * U;
  const shapes: Shape[] = [mk(N), sphere(N), mk(N)];
  const scatter = shapes[0], inf = shapes[2];

  // ∞ 자리: 관 위의 칸(col) · 줄(row). 홀수 줄은 반 칸 밀어서 벽돌처럼 채우고, x 순서로 정렬해 둠
  const slotC = new Uint16Array(N), slotR = new Uint16Array(N);
  const colU = (c: number) => (c / (U * 2)) * Math.PI * 2;
  {
    const raw = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / U); return { c: (i % U) * 2 + (r % 2), r }; });
    raw.sort((a, b) => lemX(colU(a.c)) - lemX(colU(b.c)));
    raw.forEach((q, i) => { slotC[i] = q.c; slotR[i] = q.r; });
  }
  // 칸 · 줄마다 한 번만 계산해 두는 값 (점이 많아도 가볍게)
  const cX = new Float32Array(U * 2), cY = new Float32Array(U * 2), cNx = new Float32Array(U * 2), cNy = new Float32Array(U * 2);
  const cA = new Float32Array(U * 2), cB = new Float32Array(U * 2), cL = new Float32Array(U * 2);
  const rC = new Float32Array(V), rS = new Float32Array(V), rW = new Float32Array(V);
  const rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) rnd[i] = Math.random();

  // 결과: 화면 위치 · 원근 배율 · 앞뒤(0 뒤 ~ 1 앞)
  const sx = new Float32Array(N), sy = new Float32Array(N), pf = new Float32Array(N), depth = new Float32Array(N), glow = new Float32Array(N);
  const st = { w: 0, h: 0, S: 1, phase: 0, formed: 0, cx: 0, cy: 0 };

  const resize = (w: number, h: number) => {
    st.w = w; st.h = h;
    st.S = Math.min(w * (w < 760 ? 0.235 : 0.2), h * 0.3);
    // 흩어짐: 화면 전체에 고르게
    const hw = w / 2 / st.S, hh = h / 2 / st.S;
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI;
      scatter.x[i] = (Math.random() * 2 - 1) * hw * 1.05;
      scatter.y[i] = (Math.random() * 2 - 1) * hh * 1.05;
      scatter.z[i] = (Math.random() - 0.5) * 0.6;
      scatter.tx[i] = Math.cos(a); scatter.ty[i] = Math.sin(a); scatter.tz[i] = 0;
    }
    Object.assign(scatter, sortByX(scatter));
  };

  // ∞ 모양: 매 프레임 흐르고 울룩불룩
  const buildInf = (t: number) => {
    const flow = t * 0.12, R = 0.3;
    for (let c = 0; c < U * 2; c++) {
      const u = colU(c) + flow, x = lemX(u), y = lemY(u);
      const dx = lemX(u + 0.01) - x, dy = lemY(u + 0.01) - y, dl = Math.hypot(dx, dy) || 1;
      cX[c] = x; cY[c] = y; cNx[c] = -dy / dl; cNy[c] = dx / dl;
      cA[c] = 0.32 * Math.sin(u * 3 - t * 1.3); cB[c] = 1 + 0.12 * Math.sin(u * 7 + t * 2);
      cL[c] = lightAt(u, t);
    }
    for (let r = 0; r < V; r++) {
      const v = (r / V) * Math.PI * 2 + t * 0.35;
      rC[r] = Math.cos(v); rS[r] = Math.sin(v); rW[r] = Math.sin(v * 2 + t * 0.9);
    }
    for (let i = 0; i < N; i++) {
      const c = slotC[i], q = slotR[i], r = R * (cB[c] + cA[c] * rW[q]);
      inf.x[i] = cX[c] + r * rC[q] * cNx[c]; inf.y[i] = cY[c] + r * rC[q] * cNy[c]; inf.z[i] = r * rS[q];
    }
  };

  // t: 시작 후 지난 시간(초). 모양 단계(t)와 ∞의 흐름(flowT)을 따로 받을 수 있음
  // view: 스크롤에 따라 모양을 키우고(s) 옮기고(x, y: px) 더 돌리는(rx, ry) 값 — /lab/flow 시안용, 기본은 그대로
  const update = (t: number, flowT = t, view: View = NO_VIEW) => {
    const { w, h, S } = st;
    let k = 0;
    for (let i = 1; i <= LAST; i++) if (t >= STARTS[i]) k = i;
    const from = k === 0 ? 0 : k - 1, to = k;
    const pr = k === 0 ? 1 : clamp((t - STARTS[k]) / MORPH);
    st.phase = pr >= 0.5 ? to : from;
    if (k >= LAST - 1) buildInf(reduce ? 0 : flowT);
    const A = shapes[from], B = shapes[to];

    // 회전: 모양마다 회전 값을 따로 구하고, 바뀌는 동안 섞음 (한 번에 각도가 바뀌어 툭 튀지 않게)
    const ROT_Y = [0, flowT * 0.35, Math.sin(flowT * 0.35) * 0.55];
    const ROT_X = [0, 0.18, 0.42 + Math.sin(flowT * 0.27) * 0.12];
    const m = k === 0 ? 0 : soft(pr);
    st.formed = k === 0 ? 0 : k === 1 ? m : 1;
    const ry = ROT_Y[from] + (ROT_Y[to] - ROT_Y[from]) * m + view.ry;
    const rx = ROT_X[from] + (ROT_X[to] - ROT_X[from]) * m + view.rx;
    const cyy = Math.cos(ry), syy = Math.sin(ry), cxx = Math.cos(rx), sxx = Math.sin(rx);

    // 화면 정가운데: 회전 · 원근 때문에 가까운 쪽이 커져 쏠리는 만큼, '다 모인 모양'의 범위로 재서 되돌림
    // (움직이는 중인 점은 재지 않아서 모양이 가운데로 미끄러지지 않음)
    const skip = Math.max(3, Math.floor(N / 650));
    const offOf = (s: Shape) => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < N; i += skip) {
        const X = s.x[i] * cyy + s.z[i] * syy; let Z = -s.x[i] * syy + s.z[i] * cyy;
        const Y = s.y[i] * cxx - Z * sxx; Z = s.y[i] * sxx + Z * cxx;
        const f = 4 / (4 + Z), px = X * S * f, py = Y * S * f;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
      return [-(x0 + x1) / 2, -(y0 + y1) / 2];
    };
    const oA = from === 0 ? [0, 0] : offOf(A), oB = to === 0 ? [0, 0] : offOf(B);
    const vs = view.s;
    const cx = w / 2 + view.x + (oA[0] + (oB[0] - oA[0]) * m) * vs, cy = h / 2 + view.y + (oA[1] + (oB[1] - oA[1]) * m) * vs;
    for (let i = 0; i < N; i++) {
      // 점마다 출발을 조금씩 늦추되, 이동은 부드럽게 (흩어짐 흔들림도 같이 서서히 멈춤)
      const e = k === 0 ? 0 : soft(clamp((pr - rnd[i] * 0.35) / 0.65));
      let x = A.x[i] + (B.x[i] - A.x[i]) * e;
      let y = A.y[i] + (B.y[i] - A.y[i]) * e;
      const z = A.z[i] + (B.z[i] - A.z[i]) * e;
      if (!reduce && (k === 0 || (k === 1 && e < 1))) {
        const d = (k === 0 ? 1 : 1 - e) * 0.04;
        x += Math.sin(flowT * 0.6 + i) * d; y += Math.cos(flowT * 0.5 + i * 1.3) * d;
      }
      const X = x * cyy + z * syy; let Z = -x * syy + z * cyy;
      const Y = y * cxx - Z * sxx; Z = y * sxx + Z * cxx;
      const f = 4 / (4 + Z);
      sx[i] = cx + X * S * vs * f; sy[i] = cy + Y * S * vs * f; pf[i] = f; depth[i] = clamp((1.2 - Z) / 2.4);
      // 흩어져 있을 때는 큰 글자를 가리지 않게 대부분 흐리게, 모이면서 밝아짐. ∞가 되면 빛이 흐름
      const lit = to === LAST ? e : 0;
      const veil = k === 0 ? 1 : k === 1 ? 1 - e : 0;
      glow[i] = (reduce ? 0 : cL[slotC[i]] * 0.55 * lit) - (rnd[i] > 0.12 ? 0.5 * veil : 0);
    }
    st.cx = cx; st.cy = cy;
  };

  return { sx, sy, pf, depth, glow, st, resize, update };
}
