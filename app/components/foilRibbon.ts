import { MORPH, STARTS, T_END } from "./heroField";
import { seg, viewAt, type Key } from "./heroMotion";

/*
  랜딩 · About이 같이 쓰는 은박 ∞ (12/22 "마. 모래" + "6. 고운 은박")
  랜딩(intro): 흩어짐 → 구 → ∞로 모이고, 가까이 확대하면 표면이 매끈해진다 · About: ∞ → 뫼비우스 띠
  고운 입자가 한쪽부터 흩어졌다가 다시 모이고, 스크롤해 띠가 되면 더 모인다. 자리 · 빛 · 그림자는 그래픽 카드가 계산한다.
  색은 진주(파랑 · 보라 · 살구빛), 질감은 낡은 은박: 하얗게 튀는 빛 · 얼룩 · 우그러짐 · 긁힘
  반응: 빛이 마우스를 따라 움직임 · 마우스 주변이 부풀어 오름 · 누르면 물결 · 빨리 스크롤하면 흐름이 빨라짐
*/
const TAU = Math.PI * 2;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const SHADOW = 1024;
const MAX_WAVES = 4;

// 모래알을 띠에 고르게 뿌린다
function scatter(n: number, loose = 0.7) {
  const seats = new Float32Array(n * 2);
  const step = 1 / Math.sqrt(n);
  let seed = 7;
  const shake = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * step * loose; }; // 규칙적인 줄이 구멍처럼 보이지 않게
  for (let i = 0; i < n; i++) { seats[i * 2] = (((i * 0.754877666) % 1) + shake()) * TAU; seats[i * 2 + 1] = (((i * 0.569840291) % 1) + shake()) * TAU; }
  return seats;
}

// 모래알의 자리 (화면 계산과 그림자 계산이 같이 쓴다)
const PLACE = `#version 300 es
precision highp float;
layout(location = 0) in vec2 seat;
uniform float m, flow, time, rad, scale, loose, near, air, speck, fuzz; uniform vec2 born, field; uniform vec2 rot, size, shift, mouse; uniform float touch;
uniform vec3 waves[${MAX_WAVES}];
const float PI = 3.14159265;
vec2 loop8(float u) { float s = sin(u), k = 1.45 / (1. + s * s); return vec2(k * cos(u), k * s * cos(u)); }
vec3 place(float u, float ps) {
  // 관의 단면이 한 방향으로 눌려 납작한 띠가 된다. 그 방향은 한 바퀴에 반 번 비틀린다
  float q = .3 * (1. + .3 * sin(u * 3. - time * 1.3) * sin(ps * 2. + time * .9));
  float e = 1. - 2. * abs(fract(ps / (2. * PI) + .5) - .5) * 2.;
  float A = mix(q * cos(ps), .36 * e, m);
  float B = mix(q * sin(ps), .034 * clamp(sin(ps) * 4., -1., 1.) + .03 * sin(u * 2.5 - time * .7), m);
  float c = cos(u * .5), s = sin(u * .5), a = A * c - B * s, z = A * s + B * c;
  vec2 l = loop8(u), t = normalize(loop8(u + .01) - l), n = vec2(-t.y, t.x), w = vec2(cos(u), sin(u));
  return vec3(mix(l + n * a, w * (1.16 + a), m), z);
}
vec3 turn(vec3 p) {
  float cy = cos(rot.y), sy = sin(rot.y), cx = cos(rot.x), sx = sin(rot.x);
  float z = -p.x * sy + p.z * cy; p.x = p.x * cy + p.z * sy;
  return vec3(p.x, p.y * cx - z * sx, p.y * sx + z * cx);
}
vec2 toScreen(vec3 p) { return size * .5 + shift + p.xy * scale * 4. / (4. + p.z); }
float id, formed;
float rand(float n) { return fract(sin(dot(seat, vec2(12.9898, 78.233)) + n) * 43758.5453); }
// 모래알마다 조금씩 늦게 출발하고 부드럽게 도착한다
float arrive(float t, float late) { float x = clamp((t - late * .35) / .65, 0., 1.); return .5 - cos(PI * x) / 2.; }
vec3 onSphere() { float y = clamp(1. - seat.y / PI, -1., 1.); return vec3(vec2(cos(seat.x), sin(seat.x)) * sqrt(1. - y * y), y).xzy; }
void grain(out vec3 pos, out vec3 nor, out float r) {
  float u = seat.x + flow, ps = seat.y + time * .2 * (1. - m);
  vec3 p = place(u, ps), du = place(u + .02, ps) - p, dp = place(u, ps + .02) - p;
  vec3 n = normalize(cross(du, dp)); n *= sign(dot(n, p - place(u, ps + PI)) + 1e-6);
  // 형태가 굳지 않도록 천천히 일렁이고, 모래는 한쪽부터 흩어졌다가 돌아온다
  p += .09 * sin(p.yzx * vec3(2.1, 2.6, 2.3) + time * vec3(.5, .37, .43));
  float h = fract(sin(dot(seat, vec2(12.9898, 78.233))) * 43758.5453), k = fract(h * 97.13);
  float gone = loose * pow(h, 2.5) * smoothstep(.1, 1., .5 + .5 * sin(u - time * .3 + sin(ps + time * .2) * .5));
  id = k;
  p += gone * (n * (k - .35) * 1.1 + normalize(du) * .5 * k + .28 * sin(p.zxy * 3.4 + time * .6 + k * 3.));
  float dust = 1.; formed = 1.;
  if (born.y < 1.) {
    // 시작: 화면 가득 흩어짐 → 구 → ∞
    float late = rand(1.7), a = arrive(born.x, late); formed = arrive(born.y, late);
    vec3 far = vec3((rand(3.1) * 2. - 1.) * field.x, (rand(5.3) * 2. - 1.) * field.y, rand(7.9) * .6 - .3), ball = onSphere();
    far.xy += .04 * vec2(sin(time * .6 + late * 40.), cos(time * .5 + late * 70.));
    p = mix(mix(far, ball * 1.05, a), p, formed);
    n = normalize(mix(mix(normalize(vec3(rand(2.), rand(4.), rand(6.)) - .5), ball, a), n, formed) + 1e-4);
    // 흩어져 있을 때는 글자를 가리지 않게 일부만 보인다
    dust = max(step(.98, rand(9.4)) * .8, smoothstep(.15, .8, a));
  }
  pos = turn(p); nor = turn(n);
  // 늘어난 자리의 알갱이는 조금 크게 그려 틈을 메운다
  r = rad * mix(mix(1.7, speck * mix(.5, 1.9, pow(rand(8.3), 3.)), air), clamp(length(p.xy) / 1.16, .86, 1.3), m) * (1. - .5 * min(gone * 4., 1.)) * dust;
  // 가루가 겉면에 납작하게 줄 서지 않도록 위아래로 조금씩 띄운다
  pos += nor * (rand(6.1) - .5) * (.05 + fuzz * pow(rand(4.4), 3.)) * air;
  vec2 s = toScreen(pos);
  float lift = .13 * touch * exp(-pow(length(s - mouse) / 95., 2.));
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    float off = (length(s - waves[i].xy) - waves[i].z * 520.) / 70.;
    if (waves[i].z >= 0.) lift += .13 * exp(-off * off) * (1. - waves[i].z / 1.6);
  }
  pos += nor * lift / (1. + near);
}
uniform vec3 lamp;
vec3 fromLamp(vec3 p) {  // 빛에서 본 자리: xy(-1~1), 거리
  vec3 f = normalize(-lamp), x = normalize(cross(f, vec3(0., 1., 0.))), y = cross(x, f), d = p - lamp;
  float z = dot(d, f); return vec3(dot(d, x) / z / .56, dot(d, y) / z / .56, z);
}
`;
const NEAR = "1.4", FAR = "7.0";

const SHADOW_V = PLACE + `
flat out float rz;
void main() {
  vec3 p, n; float r; grain(p, n, r); vec3 l = fromLamp(p);
  gl_Position = r < 1e-4 ? vec4(2., 2., 2., 1.) : vec4(l.xy, (l.z - ${NEAR}) / (${FAR} - ${NEAR}) * 2. - 1., 1.);
  gl_PointSize = r * 2. / (l.z * .56) * ${SHADOW / 2}.; rz = r / (${FAR} - ${NEAR});
}`;
const SHADOW_F = `#version 300 es
precision highp float; flat in float rz;
void main() { vec2 q = gl_PointCoord * 2. - 1.; float d = dot(q, q); if (d > 1.) discard; gl_FragDepth = gl_FragCoord.z - sqrt(1. - d) * rz; }`;

// 은박 빛 계산 (About은 화면의 점마다, 랜딩은 알갱이마다 한 번만)
const LIGHT = `uniform sampler2DShadow shade; uniform float dim;
// 은박에 비치는 스튜디오: 큰 창 두 개와 어두운 벽
float studio(vec3 d, float blur) {
  float a = dot(d, normalize(vec3(-.45, -.55, -.7))), b = dot(d, normalize(vec3(.62, -.12, -.77))), c = dot(d, normalize(vec3(.1, .75, -.65)));
  return .05 + .4 * smoothstep(-.35, .9, a) + .16 * smoothstep(.1, .9, c)
    + 1.7 * smoothstep(.93 - blur, .985, a) + 1.1 * smoothstep(.94 - blur, .99, b)
    - .2 * (1. - smoothstep(0., .25, abs(d.x * .8 + d.y * .5 - .12)));
}
vec3 foilColor(vec3 p, vec3 n, float open) {
  // 그림자: 빛에서 보이지 않는 자리는 어둡다
  vec3 o = p + n * .012 - lamp; float z = dot(o, lf);
  vec3 at = vec3(dot(o, lx) / z / .56, dot(o, ly) / z / .56, (z - ${NEAR}) / (${FAR} - ${NEAR}) * 2. - 1.) * .5 + .5;
  float lit = 0.;
  for (int i = 0; i < 4; i++) lit += texture(shade, at - vec3(vec2(float(i & 1) - .5, float(i >> 1) - .5) * 2.4 / ${SHADOW}., .003)) * .25;
  vec3 toward = lamp - p; float far = length(toward); toward /= far;
  float rim = max(dot(n, normalize(vec3(.8, .25, .35))), 0.);
  float id = grainId;
  // 은박: 알갱이 하나하나가 아니라 겉면 전체가 이어진 금속처럼 빛을 비춘다
  float sheet = .14 * (1. - .8 * near), worn = foil.x, streak = foil.y, spot = foil.z;
  vec3 sn = normalize(dented + n * sheet + (fract(id * vec3(13.7, 71.3, 157.9)) - .5) * sheet * .5 * (1. - near));
  vec3 bounce = reflect(vec3(0., 0., 1.), sn);
  float shine = max(studio(bounce, .05 + .16 * worn), .015);
  float t = dot(dented, normalize(vec3(.5, -.6, -.62))) * .5 + dot(center, vec3(.13, .1, .07)) + time * .02 + (spot - .5) * .5;
  float w = .5 + .5 * sin(6.2832 * t * 1.15);
  vec3 pearl = mix(mix(vec3(.2, .42, 1.), vec3(.52, .32, 1.), smoothstep(.1, .5, w)), vec3(1., .6, .46), smoothstep(.5, .95, w));
  vec3 silver = mix(vec3(.72, .76, .88), vec3(.92, .84, .72), spot);
  vec3 tone = mix(pearl, silver, .12 + .26 * worn);
  float grime = mix(1., .3, smoothstep(.45, .75, spot) * (1. - worn)) * mix(.68, 1.12, streak);
  vec3 c = tone * shine * grime * mix(.5, 1., lit) * mix(.45, 1., open) * .95;
  c += vec3(1., .98, .95) * smoothstep(.55, 1.7, shine) * grime * mix(.5, 1., lit) * .5;
  c += pearl * rim * open * .1;
  return pow(clamp(c * dim * (1. + air * (.25 + .3 * near)), 0., 1.), vec3(1. / 2.2));
}`;

const DRAW_V = PLACE + `
uniform float dpr, shiftSkin;
flat out vec3 center; flat out vec3 surface; flat out float radius; flat out vec3 lx, ly, lf; flat out float px; flat out float grainId;
flat out vec3 foil, dented;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float cloud(vec3 p) { return noise(p) * .55 + noise(p * 2.3 + 4.) * .29 + noise(p * 5.1 + 9.) * .16; }
void main() {
  grain(center, surface, radius); vec2 s = toScreen(center);
  gl_Position = vec4(s.x / size.x * 2. - 1., 1. - s.y / size.y * 2., center.z / 3., 1.);
  if (radius < 1e-4) gl_Position = vec4(2., 2., 2., 1.);
  px = max(radius, 1e-4) * scale * 4. / (4. + center.z) * dpr; gl_PointSize = px * 2. + 1.; grainId = id;
  // 얼룩 · 우그러짐 · 긁힘은 띠의 겉면에 붙어 함께 흐른다
  float u = seat.x, e = 1. - 2. * abs(fract(seat.y / (2. * PI) + .5) - .5) * 2., wide = 1.16 + .36 * e * cos(u * .5);
  vec3 skin = vec3(cos(u) * wide, sin(u) * wide, .36 * e * sin(u * .5));
  // ∞일 때는 관, 띠일 때는 띠의 겉면을 따라 무늬가 이어지게
  float twist = seat.y + u * .5; // 관은 한 바퀴에 반 번 비틀려 있다
  skin = mix(vec3(cos(u) * (1.1 + .3 * cos(twist)), sin(u) * (1.1 + .3 * cos(twist)), .3 * sin(twist)), skin, m);
  skin = mix(onSphere() * 1.1, skin, formed) + shiftSkin; // 랜딩의 구에서 무늬가 직선으로 끊겨 보이지 않게 옮김
  vec3 dent = vec3(cloud(skin * 2.6 + 3.), cloud(skin * 2.6 + 17.), cloud(skin * 2.6 + 31.)) - .5;
  dented = normalize(surface + dent * 1.5);
  foil = vec3(smoothstep(.36, .64, cloud(skin * 3.1 + 50.)), noise(vec3(cos(u) * 5., sin(u) * 5., abs(e) * 34.)), cloud(skin * 9. + 70.));
  lf = normalize(-lamp); lx = normalize(cross(lf, vec3(0., 1., 0.))); ly = cross(lx, lf);
}`;
const DRAW_F = `#version 300 es
precision highp float; precision highp sampler2DShadow;
flat in vec3 center; flat in vec3 surface; flat in float radius; flat in vec3 lx, ly, lf; flat in float px; flat in float grainId; uniform float time, near, air;
flat in vec3 foil, dented;
uniform vec3 lamp; ${LIGHT}
out vec4 color;
void main() {
  vec2 q = (gl_PointCoord * 2. - 1.) * (px + .5) / px;
  float d = dot(q, q), cover = clamp((1. - sqrt(d)) * px + .5, 0., 1.);
  if (cover <= 0.) discard;
  vec3 n = normalize(vec3(q, -sqrt(max(0., 1. - d)))), p = center + n * radius;
  gl_FragDepth = gl_FragCoord.z + n.z * radius / 6. * (1. - .8 * near);
  color = vec4(foilColor(p, n, mix(smoothstep(-.35, .9, dot(n, surface)), 1., near)) * cover, cover);
}`;

// 랜딩은 화면 가득 확대되므로 빛을 알갱이마다 한 번만 계산하고, 안 보이는 뒷면은 그리지 않는다
const LITE_V = DRAW_V.replace("precision highp float;", "precision highp float; precision highp sampler2DShadow;")
  .replace("void main() {", LIGHT + "\nflat out vec3 tint;\nvoid main() {")
  .replace(/}$/, `  tint = foilColor(center - vec3(0., 0., radius), vec3(0., 0., -1.), 1.);
  if (near > .5 && surface.z > .35) gl_Position = vec4(2., 2., 2., 1.);
}`);
const LITE_F = `#version 300 es
precision highp float; flat in vec3 surface, tint; flat in float radius, px; uniform float near; out vec4 color;
void main() {
  vec2 q = (gl_PointCoord * 2. - 1.) * (px + .5) / px;
  float d = dot(q, q), cover = clamp((1. - sqrt(d)) * px + .5, 0., 1.);
  if (cover <= 0.) discard;
  vec3 n = vec3(q, -sqrt(max(0., 1. - d)));
  gl_FragDepth = gl_FragCoord.z + n.z * radius / 6. * (1. - .8 * near);
  color = vec4(tint * mix(.7 + .3 * smoothstep(-.35, .9, dot(n, surface)), 1., near) * mix(cover, 1., near), cover); // 확대하면 알갱이 테두리가 어둡지 않게
}`;

type Scene = { keys: Key[]; dim: number };
// 여는 장면(12/23): o초일 때 얼마나 가까이(zoom) · 밝게(light) · 알갱이 사이를 벌려(air) 볼지, 처음 나타나는 정도(fade), 구가 ∞로 바뀌기 시작하는 때(wait)
export type Shot = { zoom: number; light: number; air: number; fade: number; wait: number; speed?: number };
export function mountFoilRibbon(track: HTMLElement, cv: HTMLCanvasElement, compose: (p: number, w: number, h: number) => Scene, intro = false, open?: (o: number, w: number, h: number) => Shot) {
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return;
  const small = innerWidth < 760, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = small ? (intro ? 120000 : 75000) : intro ? 600000 : 260000, rad = small ? 0.0098 : intro ? 0.0053 : 0.0058;

  // 그리는 프로그램 두 개를 한꺼번에 맡기고 나서 확인한다 (하나씩 확인하면 그때마다 기다려서 첫 화면이 늦어짐)
  const parts: [WebGLProgram, WebGLShader[]][] = [];
  const build = (v: string, f: string) => {
    const shaders: WebGLShader[] = [];
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code); gl.compileShader(s);
      gl.attachShader(program, s); shaders.push(s);
    }
    gl.linkProgram(program);
    parts.push([program, shaders]);
    const seen = new Map<string, WebGLUniformLocation | null>();
    return { program, at: (name: string) => { if (!seen.has(name)) seen.set(name, gl.getUniformLocation(program, name)); return seen.get(name)!; } };
  };
  const cast = build(SHADOW_V, SHADOW_F), paint = intro ? build(LITE_V, LITE_F) : build(DRAW_V, DRAW_F);
  const seats = scatter(N, intro ? 4 : 0.7); // 프로그램이 준비되는 동안 계산
  for (const [program, shaders] of parts) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(program), ...shaders.map((x) => gl.getShaderInfoLog(x)));
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, seats, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW, SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const room = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, room);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  gl.enable(gl.DEPTH_TEST);

  let w = 0, h = 0, S = 1, dpr = 1, sharp = 1, slow = 0, seen = 0;
  const resize = () => {
    // 랜딩은 화면 가득 확대되어 조금 가볍게
    dpr = Math.min(devicePixelRatio || 1, intro ? 1.5 : 2) * sharp; w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    S = Math.min(w * (w < 760 ? 0.235 : 0.2), h * 0.3);
  };
  resize();

  let mx = 0, my = 0, over = false, touch = 0, lx = 0, ly = 0, sx = 0, sy = 0;
  const onMove = (e: PointerEvent) => {
    const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top;
    over = mx >= 0 && mx <= w && my >= 0 && my <= h;
  };
  const onLeave = () => { over = false; };
  const waves = Array.from({ length: MAX_WAVES }, () => ({ x: 0, y: 0, age: -1 }));
  let next = 0;
  const onClick = (e: MouseEvent) => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (!reduce && e.detail && x >= 0 && x <= w && y >= 0 && y <= h) waves[next++ % MAX_WAVES] = { x, y, age: 0 };
  };
  addEventListener("resize", resize);
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("click", onClick);
  document.addEventListener("pointerleave", onLeave);

  let O = 0, T = 0, last = performance.now(), raf = 0, rush = 0, lastTop: number | null = null;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const box = track.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= innerHeight || !w || !h) { lastTop = null; return; }
    const speed = lastTop === null || !dt ? 0 : Math.abs(box.top - lastTop) / dt;
    lastTop = box.top;
    // 화면이 끊기는 기기에서는 해상도를 조금씩 낮춘다
    slow += dt; seen++;
    if (seen === 24) { if (slow / seen > 0.026 && sharp > 0.55) { sharp *= 0.82; resize(); } slow = seen = 0; }
    rush += (Math.min(3.5, speed / 700) - rush) * Math.min(1, dt * 4);
    T += reduce ? 0 : dt * (1 + rush);
    const p = clamp(-box.top / Math.max(1, box.height - innerHeight));
    const { keys, dim } = compose(p, w, h), view = viewAt(p, keys, w, h), near = clamp((view.s - 1.3) / 1);
    const shot = open?.(O, w, h);
    if (shot) { O += dt * (shot.speed ?? 1); view.s *= shot.zoom; }
    const m = intro ? 0 : seg(p, 0.08, 0.46);
    // 시작 모양은 약 4초면 ∞. 바로 스크롤하면 그만큼 앞당긴다
    const t = !intro || reduce ? T_END : Math.max(shot ? STARTS[1] + MORPH + Math.max(0, O - shot.wait) : T, clamp(p / 0.08) * T_END);
    const ball = clamp((t - STARTS[1]) / MORPH), loop = clamp((t - STARTS[2]) / MORPH);
    const soft = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2, turnTo = (a: number, b: number) => (a + (b - a) * soft(loop)) * soft(ball);

    const ease = Math.min(1, dt * 3.5), quick = Math.min(1, dt * 12);
    lx += ((over && !reduce ? mx / w - 0.5 : 0) - lx) * ease; ly += ((over && !reduce ? my / h - 0.5 : 0) - ly) * ease;
    touch += ((over && !reduce ? 1 : 0) - touch) * ease; sx += (mx - sx) * quick; sy += (my - sy) * quick;
    for (const q of waves) if (q.age >= 0) { q.age += dt; if (q.age > 1.6) q.age = -1; }

    const ry = turnTo(T * 0.35, Math.sin(T * 0.35) * (0.5 + (0.16 - 0.5) * m)) - lx * 0.35 + view.ry;
    const rx = turnTo(0.18, (0.42 + Math.sin(T * 0.27) * 0.12) * (1 - m) - 0.92 * m) + ly * 0.25 + view.rx;
    const wave = new Float32Array(waves.flatMap(q => [q.x, q.y, q.age]));
    const set = ({ program, at }: ReturnType<typeof build>) => {
      gl.useProgram(program);
      gl.uniform1f(at("m"), m); gl.uniform1f(at("flow"), (T * 0.1) % (TAU * 2)); gl.uniform1f(at("time"), T % (TAU * 100));
      gl.uniform1f(at("rad"), rad); gl.uniform1f(at("scale"), S * view.s); gl.uniform1f(at("touch"), touch);
      gl.uniform2f(at("born"), ball, loop); gl.uniform2f(at("field"), w / 2 / S * 1.05, h / 2 / S * 1.05);
      gl.uniform1f(at("loose"), intro ? 0.5 - 0.48 * near : 1 - 0.45 * m); gl.uniform1f(at("near"), near);
      // 랜딩은 가까이 갈수록 가루 사이를 벌린다. 그림자는 빈틈 없이 계산해야 얼룩지지 않는다
      gl.uniform1f(at("air"), intro && program === paint.program ? (0.7 + 0.3 * near) * (shot?.air ?? 1) : 0); gl.uniform1f(at("fuzz"), 0.2); gl.uniform1f(at("speck"), small ? 0.38 : 0.25);
      gl.uniform2f(at("rot"), rx, ry); gl.uniform2f(at("size"), w, h); gl.uniform2f(at("shift"), view.x, view.y);
      gl.uniform2f(at("mouse"), sx, sy); gl.uniform3fv(at("waves"), wave);
      gl.uniform3f(at("lamp"), -1.9 + lx * 3.4, -2.1 + ly * 2.4, -2.5);
    };
    // 1) 빛에서 본 거리 → 2) 화면
    gl.bindFramebuffer(gl.FRAMEBUFFER, room); gl.viewport(0, 0, SHADOW, SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindTexture(gl.TEXTURE_2D, null); set(cast); gl.drawArrays(gl.POINTS, 0, N);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindTexture(gl.TEXTURE_2D, map); set(paint);
    // 입자가 작아서 밝게
    gl.uniform1f(paint.at("dpr"), dpr); gl.uniform1f(paint.at("dim"), (0.45 + 0.55 * (dim + (shot?.light ?? 0))) * 2.3 * (shot?.fade ?? 1)); gl.uniform1f(paint.at("shiftSkin"), intro ? 7 : 0); gl.uniform1i(paint.at("shade"), 0);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", resize); removeEventListener("pointermove", onMove);
    removeEventListener("click", onClick); document.removeEventListener("pointerleave", onLeave);
  };
}
