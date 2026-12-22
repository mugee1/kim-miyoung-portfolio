"use client";

import { useEffect, useRef } from "react";

/*
  프로젝트 → 푸터 "가루로 흩어져 ∞로 모이기" (12/22 점 480개 → 랜딩과 같은 은박 가루).
  사진은 화면에 멈춰 50svh 동안 그대로 보이고(CSS .case-next), 그다음부터 p가 0→1:
  0 ~ 0.4   사진이 멈춘 채 아래쪽부터 모래처럼 날아가 화면에 퍼지고, 은박색으로 바뀜. 아직 안 닿은 부분은 진짜 사진(마스크)
  0.4 ~ 0.57  화면에 퍼진 채로 떠 있음
  0.57 ~ 0.95  연락 섹션이 올라오고, 가루가 소용돌이치며 푸터의 ∞로 모임. 다 모이면 가루는 사라지고 ∞ 선만 남음
  게이지(FooterLoop)는 선으로만 참.
  움직임 줄이기 설정이거나 WebGL2가 없으면 아무것도 하지 않음 (사진과 ∞ 선은 그대로 보임).
*/

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const KNOTS = 64; // ∞ 선을 나눈 점의 수

const VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 seat;
layout(location = 1) in vec3 luck;
uniform float p, time, dpr, grain, thick, photo, edge, lift;
uniform vec2 view; uniform vec4 stage; uniform vec2 knots[${KNOTS}];
uniform sampler2D picture;
out vec4 tint; flat out float px;
const float PI = 3.14159265;
float hash(vec2 q) { vec3 k = fract(vec3(q.xyx) * .1031); k += dot(k, k.yzx + 33.33); return fract((k.x + k.y) * k.z); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float cloud(vec2 q) { return noise(q) * .6 + noise(q * 2.3 + 7.) * .28 + noise(q * 5.3 + 13.) * .12; }
float soft(float t) { t = clamp(t, 0., 1.); return t * t * (3. - 2. * t); }
vec2 knot(float u) { float k = fract(u) * ${KNOTS}.; int i = int(k); return mix(knots[i % ${KNOTS}], knots[(i + 1) % ${KNOTS}], fract(k)); }
void main() {
  // 1) 사진 위의 자리 → 물결처럼 퍼진 자리
  vec2 from = stage.xy + seat * stage.zw;
  float patchy = cloud(seat * vec2(5., 3.5)) * .7 + luck.x * .3;
  // 흩어지는 경계(edge)가 아래에서 위로 올라간다. 경계보다 위는 아직 사진이라 가루를 그리지 않는다
  float gone = clamp((seat.y - edge + (patchy - .5) * .16) / .7, 0., 1.), s1 = gone * (2. - gone), s2 = soft((p - .57 - patchy * .1) / (.36 - patchy * .1));
  if (seat.y < edge - .07) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; tint = vec4(0.); px = 0.; return; }
  vec2 q = seat * vec2(3.2, 2.2);
  float swell = cloud(q + time * .03);
  vec2 drift = vec2(cloud(q + vec2(0., time * .05) + 20.) - .5, cloud(q + vec2(time * .04, 0.) + 40.) - .5) * vec2(.85, .7) * view.y;
  // 물결 사이가 비지 않게 넓게 섞는다
  drift += (luck.yz - .5) * view.y * (.03 + .45 * luck.x * luck.x * luck.x);
  vec2 mid = from + (drift + vec2(0., view.y * .05 + lift)) * s1;
  // 2) 푸터의 ∞: 가는 관을 따라 천천히 흐른다
  float u = fract(luck.x + time * .012), a = luck.y * 2. * PI + time * .25;
  vec2 c = knot(u), t = normalize(knot(u + .012) - c), n = vec2(-t.y, t.x);
  float fat = thick * (1. + .22 * sin(u * 6. * PI - time * .9)) * (1. + .9 * pow(luck.z, 14.));
  vec2 to = c + n * cos(a) * fat;
  // 소용돌이치며 모인다
  vec2 away = mid - to; float turn = 1.5 * s2, cs = cos(turn), sn = sin(turn);
  vec2 at = to + mat2(cs, sn, -sn, cs) * away * (1. - s2);
  // 3) 색: 사진 색 → 은박 (랜딩과 같은 파랑 · 보라 · 살구빛)
  float e = .04;
  vec3 wave = normalize(vec3(swell - cloud(q + vec2(e, 0.) + time * .03), swell - cloud(q + vec2(0., e) + time * .03), .018));
  vec3 tube = normalize(vec3(n * cos(a), sin(a)));
  vec3 dent = (vec3(noise(c * .13 + 3.), noise(c * .13 + 11.), .5) - .5) * .9;
  vec3 nor = normalize(mix(wave, normalize(tube + dent), s2) + (luck - .5) * .35);
  vec3 bounce = reflect(vec3(0., 0., -1.), nor);
  float win = smoothstep(.55, .98, dot(bounce, normalize(vec3(-.45, -.6, .66)))) + .6 * smoothstep(.7, .98, dot(bounce, normalize(vec3(.7, -.1, .7))));
  float spot = mix(cloud(q * 3. + 60.), noise(c * .09 + 30.), s2);
  float w = .5 + .5 * sin(6.2832 * (nor.x * .35 - nor.y * .3 + spot * .7 + u * s2 + time * .02));
  vec3 pearl = mix(mix(vec3(.2, .42, 1.), vec3(.52, .32, 1.), smoothstep(.1, .5, w)), vec3(1., .6, .46), smoothstep(.5, .95, w));
  vec3 foil = mix(pearl, vec3(.8, .8, .82), .22) * (.2 + .38 * max(nor.z, 0.) + win) + vec3(1., .98, .95) * smoothstep(.6, 1.3, win) * .6;
  foil *= mix(1., .45, smoothstep(.55, .8, spot));
  foil = pow(clamp(foil, 0., 1.), vec3(1. / 2.2));
  vec3 shot = texture(picture, seat).rgb;
  float born = photo * (1. - smoothstep(.15, .85, s1));
  tint = vec4(mix(foil, shot, born), 1.);
  // 사진일 때는 빈틈없이, 퍼지면 곱게, ∞에서는 가장 곱게
  float r = grain * mix(mix(1.05, .5 + .6 * luck.z * luck.z, soft(s1 * 1.6)), 0., s2) + mix(.45, .8, luck.z) * s2;
  px = r * dpr;
  gl_Position = vec4(at / view * vec2(2., -2.) + vec2(-1., 1.), -tube.z * s2 * .5, 1.);
  gl_PointSize = px * 2. + 1.;
}`;
const FRAG = `#version 300 es
precision highp float; in vec4 tint; flat in float px; out vec4 color;
void main() {
  float d = length(gl_PointCoord * 2. - 1.) * (px + .5), a = tint.a * clamp(px + .5 - d, 0., 1.) * min(1., px * 1.6);
  if (a < .02) discard;
  color = vec4(tint.rgb * a, a);
}`;

export default function DotBridge() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const article = document.querySelector<HTMLElement>(".case-next");
    const stage = document.querySelector<HTMLElement>(".case-next .case-stage");
    const media = document.querySelector<HTMLElement>(".case-next .case-media");
    const name = document.querySelector<HTMLElement>(".case-next .case-copy");
    const shot = media?.querySelector("img");
    const contact = document.getElementById("contact");
    const base = contact?.querySelector<SVGPathElement>(".loop-base");
    if (!article || !stage || !media || !contact || !base) return;
    const gl = cv.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return;

    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return; }
    gl.useProgram(program);
    const names = ["p", "time", "dpr", "grain", "thick", "photo", "edge", "lift", "view", "stage", "knots"] as const;
    const at = Object.fromEntries(names.map(n => [n, gl.getUniformLocation(program, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;

    const small = window.innerWidth <= 760;
    const N = small ? 110000 : 420000;
    const data = new Float32Array(N * 5);
    for (let i = 0; i < N; i++) data.set([Math.random(), Math.random(), Math.random(), Math.random(), Math.random()], i * 5);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

    // 지금 화면에 보이는 사진을 그대로 옮겨 가루의 색으로 쓴다 (object-fit: cover 자리 계산)
    let photo = 0;
    const takePhoto = () => {
      photo = 0;
      if (!shot?.complete || !shot.naturalWidth) return;
      const s = stage.getBoundingClientRect(), r = shot.getBoundingClientRect();
      if (!s.width || !r.width) return;
      const paper = document.createElement("canvas"), k = Math.min(1, 1024 / s.width);
      paper.width = s.width * k; paper.height = s.height * k;
      const ink = paper.getContext("2d")!;
      ink.fillStyle = "#000"; ink.fillRect(0, 0, paper.width, paper.height);
      const [ox, oy] = getComputedStyle(shot).objectPosition.split(" ").map(v => parseFloat(v) / 100);
      const z = Math.max(r.width / shot.naturalWidth, r.height / shot.naturalHeight), cw = r.width / z, ch = r.height / z;
      ink.drawImage(shot, (shot.naturalWidth - cw) * ox, (shot.naturalHeight - ch) * oy, cw, ch, (r.left - s.left) * k, (r.top - s.top) * k, r.width * k, r.height * k);
      const shade = ink.createLinearGradient(0, paper.height, 0, paper.height * 0.72);
      shade.addColorStop(0, "rgba(0,0,0,.8)"); shade.addColorStop(1, "rgba(0,0,0,0)");
      ink.fillStyle = shade; ink.fillRect(0, 0, paper.width, paper.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
      photo = 1;
    };

    const len = base.getTotalLength();
    const track = Array.from({ length: KNOTS }, (_, i) => base.getPointAtLength((i / KNOTS) * len));
    const spots = new Float32Array(KNOTS * 2);
    let dpr = 1, w = 0, h = 0, raf = 0, T = 0, last = 0, P = 0, sharp = 1, slow = 0, seen = 0;
    const size = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1) * sharp; w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
    };
    const rest = () => { media.style.maskImage = base.style.opacity = ""; if (name) name.style.opacity = ""; contact.classList.remove("is-gathering"); cv.style.opacity = "0"; last = 0; photo = 0; P = 0; if (shot) shot.style.animationPlayState = ""; };

    const frame = (now: number) => {
      raf = 0;
      const vh = window.innerHeight;
      // 끝 = 페이지 맨 아래 (연락 섹션이 화면보다 짧으면 위쪽이 0까지 못 올라옴)
      const end = Math.max(0, vh - contact.offsetHeight), pin = article.offsetHeight - stage.offsetHeight, past = -article.getBoundingClientRect().top;
      const hold = Math.min(vh * 0.5, pin), goal = clamp((past - hold) / Math.max(1, pin - hold + vh - end));
      // 사진이 멈춰 있는 동안 미리 준비해 두면 흩어지기 시작할 때 끊기지 않는다
      if (past > hold * 0.5 && !photo && P < 0.02) { takePhoto(); if (photo && shot) shot.style.animationPlayState = "paused"; }
      if ((goal <= 0 && P < 0.001) || !w) {
        if (last) rest();
        else if (past < 0 && photo) { photo = 0; if (shot) shot.style.animationPlayState = ""; }
        return;
      }
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
      // 마우스 휠은 뚝뚝 끊어서 움직이므로 천천히 따라가게 한다
      P += (goal - P) * (1 - Math.exp(-dt * 6));
      if (Math.abs(goal - P) < 0.0005) P = goal;
      const p = P, edge = 1.08 - (p / 0.4) * 1.86;
      // 화면이 끊기는 기기에서는 해상도를 조금씩 낮춘다
      slow += dt; seen++;
      if (seen === 24) { if (slow / seen > 0.026 && sharp > 0.55) { sharp *= 0.82; size(); } slow = seen = 0; }

      media.style.maskImage = `linear-gradient(#000 ${(edge - 0.055) * 100}%, transparent ${(edge + 0.045) * 100}%)`;
      if (name) name.style.opacity = String(1 - clamp(p / 0.06));
      contact.classList.add("is-gathering"); // 글자가 가루 위에 오게
      // 가루가 선 위에 다 모이면 가루는 사라지고 ∞ 선만 남는다
      base.style.opacity = String(clamp((p - 0.92) / 0.05));
      cv.style.opacity = String(1 - clamp((p - 0.95) / 0.05));
      if (p >= 1) { if (goal < 1) ask(); return; }
      const s = stage.getBoundingClientRect(), lb = base.ownerSVGElement!.getBoundingClientRect(), k = lb.width / 120;
      track.forEach((q, i) => { spots[i * 2] = lb.left + q.x * k; spots[i * 2 + 1] = lb.top + q.y * k; });
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(at.p, p); gl.uniform1f(at.time, T); gl.uniform1f(at.dpr, dpr); gl.uniform1f(at.photo, photo); gl.uniform1f(at.edge, edge); gl.uniform1f(at.lift, -Math.min(0, s.top) * 0.6);
      gl.uniform1f(at.grain, Math.sqrt((s.width * s.height) / N)); gl.uniform1f(at.thick, (5 - 4.4 * clamp((p - 0.86) / 0.1)) * k); // 끝에는 선 굵기로 가늘어진다
      gl.uniform2f(at.view, w, h); gl.uniform4f(at.stage, s.left, s.top, s.width, s.height); gl.uniform2fv(at.knots, spots);
      gl.drawArrays(gl.POINTS, 0, N);
      raf = requestAnimationFrame(frame);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };

    size(); ask();
    window.addEventListener("scroll", ask, { passive: true });
    const onResize = () => { size(); ask(); };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", onResize);
      rest();
    };
  }, []);

  return <canvas ref={ref} className="dot-bridge" aria-hidden="true" />;
}
