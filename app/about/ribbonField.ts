import { lightAt, ribbonDensity, type DotField, type View } from "../components/heroField";
import { seg } from "../components/heroMotion";

/*
  About의 띠: ∞가 한 번 풀려 뫼비우스 띠가 된다.
  파란 점(나)은 띠를 한 바퀴 돌아 같은 자리의 반대쪽 면에 도착한다.
*/
type P = [x: number, y: number, z: number];

const TAU = Math.PI * 2;
const R = 1.16, HALF = 0.36; // 띠의 반지름 · 폭의 절반
const START = Math.PI / 2; // 파란 점의 출발 자리: 보는 사람과 가장 가까운 앞쪽
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
// ∞의 가운데 선
const loop = (a: number) => {
  const k = 1.45 / (1 + Math.sin(a) ** 2);
  return [k * Math.cos(a), k * Math.sin(a) * Math.cos(a)];
};

export function createRibbonField(small: boolean) {
  const [LINES, PER_LINE] = ribbonDensity(small), N = LINES * PER_LINE, COLS = PER_LINE * 2;
  const sx = new Float32Array(N), sy = new Float32Array(N), pf = new Float32Array(N), depth = new Float32Array(N), glow = new Float32Array(N);
  const dot = { x: 0, y: 0, r: 0, behind: false }; // 파란 구슬: 화면 위치 · 반지름(px)
  const state: { p: number; onDraw?: () => void } = { p: 0 }; // p = 스크롤 진행
  let w = 0, h = 0, S = 1;

  // 칸(col) · 줄(row)마다 한 번만 계산해 두는 값. 홀수 줄은 반 칸 밀어서 벽돌처럼 채운다
  const cols = Array.from({ length: 10 }, () => new Float32Array(COLS));
  const [lx, ly, nx, ny, wob, cu, su, ch, sh, light] = cols;
  const rowC = new Float32Array(LINES), rowS = new Float32Array(LINES), rowW = new Float32Array(LINES), rowE = new Float32Array(LINES);
  let lastP = 0;

  const field: DotField = {
    sx, sy, pf, depth, glow, ping: null,
    resize(W, H) { w = W; h = H; S = Math.min(w * (w < 760 ? 0.235 : 0.2), h * 0.3); },
    update(_, t = 0, view = { s: 1, x: 0, y: 0, rx: 0, ry: 0 }) { draw(state.p, t, view); state.onDraw?.(); },
  };

  const draw = (p: number, t: number, view: View) => {
    const m = seg(p, 0.08, 0.46);
    const ry = Math.sin(t * 0.35) * mix(0.5, 0.16, m) + view.ry;
    const rx = mix(0.42 + Math.sin(t * 0.27) * 0.12, -0.92, m) + view.rx;
    const cy = Math.cos(ry), sny = Math.sin(ry), cx = Math.cos(rx), snx = Math.sin(rx);
    const put = ([x, y, z]: P) => {
      const X = x * cy + z * sny, z1 = -x * sny + z * cy, Y = y * cx - z1 * snx, Z = y * snx + z1 * cx, f = 4 / (4 + Z);
      return [w / 2 + view.x + X * S * view.s * f, h / 2 + view.y + Y * S * view.s * f, f, Z];
    };
    for (let c = 0; c < COLS; c++) {
      const u = (c / COLS) * TAU + t * 0.1, [x, y] = loop(u), [x2, y2] = loop(u + 0.01), l = Math.hypot(x2 - x, y2 - y) || 1;
      lx[c] = x; ly[c] = y; nx[c] = -(y2 - y) / l; ny[c] = (x2 - x) / l;
      wob[c] = 0.32 * Math.sin(u * 3 - t * 1.3);
      cu[c] = Math.cos(u); su[c] = Math.sin(u); ch[c] = Math.cos(u / 2); sh[c] = Math.sin(u / 2);
      light[c] = lightAt(u, t) * 0.55;
    }
    for (let r = 0; r < LINES; r++) {
      const v = ((r + 0.25) / LINES) * TAU, spin = v + t * 0.35 * (1 - m);
      rowC[r] = Math.cos(spin); rowS[r] = Math.sin(spin); rowW[r] = Math.sin(spin * 2 + t * 0.9);
      rowE[r] = 1 - 2 * Math.abs(v > Math.PI ? v / Math.PI - 2 : v / Math.PI); // 납작해졌을 때 띠 폭에서의 자리(-1~1), 간격이 고르다
    }
    // 파란 구슬: 띠의 면에 닿은 채 굴러간다. 뒷면에서 출발해 한 바퀴를 돌면 앞면에 도착
    const u = START + TAU * seg(p, 0.34, 0.98), c0 = Math.cos(u), s0 = Math.sin(u), size = (small ? 20 : 50) * Math.sqrt(view.s);
    const lift = -size / (S * view.s), side = lift * Math.sin(u / 2);
    const [ax, ay] = loop(u), bx = mix(ax, R * c0, m), by = mix(ay, R * s0, m);
    const o = put([bx + c0 * side, by + s0 * side, -lift * Math.cos(u / 2)]);
    dot.x = o[0]; dot.y = o[1]; dot.r = size * o[2] ** 1.5; dot.behind = o[3] > put([bx, by, 0])[3];
    // 빛이 왼쪽 위에서 오므로 그림자는 오른쪽 아래 점들을 어둡게 한다. 구슬이 띠 뒤에 있으면 앞을 가리는 점을 흐리게 해 비쳐 보이게 한다
    const k0 = dot.behind ? 0 : 1, shade = seg(p, 0.3, 0.4), shR = dot.r * (k0 ? 1.55 : 1.35), shX = dot.x + dot.r * 0.55 * k0, shY = dot.y + dot.r * 0.7 * k0;
    field.lamp = { x: dot.x, y: dot.y, r: dot.r, on: shade * (dot.behind ? 0.6 : 1) };
    const hide = k0 * shade * dot.r * 0.97;
    const n = 1 - m, scale = S * view.s, ox = w / 2 + view.x, oy = h / 2 + view.y;
    for (let r = 0, i = 0; r < LINES; r++) {
      for (let k = 0; k < PER_LINE; k++, i++) {
        const c = k * 2 + (r % 2);
        // 관의 단면(원)이 한 방향으로 눌려 납작한 띠가 된다. 그 방향은 한 바퀴에 반 번 비틀린다.
        // 관일 때부터 같은 비틀림을 쓰므로 어느 순간에도 이음새가 벌어지지 않는다
        const q = 0.3 * (1 + wob[c] * rowW[r]), A = q * rowC[r] * n + HALF * rowE[r] * m, B = q * rowS[r] * n;
        const a = A * ch[c] - B * sh[c], z = A * sh[c] + B * ch[c];
        const x = (lx[c] + nx[c] * a) * n + (R + a) * cu[c] * m;
        const y = (ly[c] + ny[c] * a) * n + (R + a) * su[c] * m;
        const X = x * cy + z * sny, z1 = -x * sny + z * cy, Y = y * cx - z1 * snx, Z = y * snx + z1 * cx, f = 4 / (4 + Z);
        sx[i] = ox + X * scale * f; sy[i] = oy + Y * scale * f; pf[i] = f;
        depth[i] = Math.max(0, Math.min(1, (1.2 - Z) / 2.4)); glow[i] = light[c];
        const gx = Math.abs(sx[i] - shX), gy = Math.abs(sy[i] - shY);
        if (shade && gx < shR && gy < shR) glow[i] -= 1.1 * shade * Math.max(0, 1 - Math.hypot(gx, gy) / shR);
        // 띠 뒤에 있는 구슬은 앞을 지나는 점을 잘게 해 또렷이 비치게 하고,
        // 앞에 있는 구슬은 유리 너머로 점이 비치지 않게 그 자리의 점을 지운다
        const over = shade && gx < shR * 2 && gy < shR * 2 ? Math.hypot(sx[i] - dot.x, sy[i] - dot.y) : Infinity;
        if (over < hide) { pf[i] = 0; glow[i] = -2; }
        else if (!k0 && over < dot.r) { pf[i] *= 1 - 0.45 * shade; glow[i] -= 0.5 * shade; }
      }
    }
    // 한 바퀴를 다 돌아 도착하는 순간 물결이 한 번 퍼진다
    if (lastP < 0.96 && p >= 0.96) field.ping = { x: dot.x, y: dot.y };
    lastP = p;
  };

  return { field, dot, state };
}
