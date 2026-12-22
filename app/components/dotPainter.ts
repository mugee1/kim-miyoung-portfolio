/*
  점 그리기: 점이 1만 개가 넘어도 끊기지 않게 그래픽 카드(WebGL)로 한 번에 그린다.
  WebGL을 쓸 수 없는 기기에서는 2D 캔버스로 그린다 (fast = false → 엔진이 점을 덜 그림)
  data: 점마다 [x, y, 반지름, 밝기]
*/
const VERT = `
attribute vec4 a; uniform vec2 size; uniform float dpr; uniform vec4 lamp; uniform float time;
varying float light; varying float r; varying vec3 tint; varying vec2 toward;
void main() {
  gl_Position = vec4(a.x / size.x * 2. - 1., 1. - a.y / size.y * 2., 0., 1.);
  // 크리스털 구슬이 가까우면 구슬에서 갈라진 빛(파랑 · 보라 · 주황)을 받는다
  vec2 d = a.xy - lamp.xy;
  float far = length(d) / max(lamp.z, 1.);
  float near = lamp.w * exp(-max(far - 1., 0.) * 1.5) * smoothstep(.8, 1., far);
  float ray = pow(.5 + .5 * sin(atan(d.y, d.x) * 7. + time * .9 + far * 1.6), 5.);
  vec3 prism = mix(vec3(.44, .66, 1.), vec3(.72, .5, 1.), .5 + .5 * sin(far * 5. - time));
  prism = mix(prism, vec3(1., .62, .26), smoothstep(.55, 1., ray));
  tint = mix(vec3(1.), prism, clamp(near * 1.15, 0., .92));
  toward = mix(vec2(-.5, -.6), -d / max(length(d), 1.) * .75, clamp(near * 1.4, 0., 1.));
  light = min(1., a.w * (1. + near * (.35 + ray * 1.1)));
  r = a.z * dpr * (1. + near * ray * .3); gl_PointSize = r * 2. + 1.;
}`;
const FRAG = `
precision mediump float; varying float light; varying float r; varying vec3 tint; varying vec2 toward;
void main() {
  vec2 q = (gl_PointCoord - .5) * (r * 2. + 1.);
  float d = length(q);
  // 점 하나하나도 빛을 받는 작은 구슬: 빛 쪽은 밝게, 반대쪽은 어둡게
  vec2 n = q / max(r, .5);
  float ball = dot(vec3(n, sqrt(max(0., 1. - dot(n, n)))), normalize(vec3(toward, .75)));
  float shade = mix(1., .34 + .86 * max(ball, 0.), smoothstep(.9, 2., r));
  vec3 c = tint * shade + smoothstep(.93, 1., ball) * .35 * smoothstep(1.2, 2.4, r);
  float k = light * clamp(r + .5 - d, 0., 1.);
  gl_FragColor = vec4(min(c, 1.) * k, k);
}`;

export type Lamp = { x: number; y: number; r: number; on: number };
export type DotPainter = {
  fast: boolean;
  resize: (w: number, h: number, dpr: number) => void;
  draw: (data: Float32Array, count: number, lamp?: Lamp, time?: number) => void;
  dispose: () => void;
};

export function createDotPainter(cv: HTMLCanvasElement): DotPainter | null {
  const gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return flat(cv);
  let W = 1, H = 1, D = 1, size: WebGLUniformLocation | null = null, ratio: WebGLUniformLocation | null = null;
  let lampAt: WebGLUniformLocation | null = null, clock: WebGLUniformLocation | null = null;

  const setup = () => {
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program); gl.useProgram(program);
    size = gl.getUniformLocation(program, "size"); ratio = gl.getUniformLocation(program, "dpr");
    lampAt = gl.getUniformLocation(program, "lamp"); clock = gl.getUniformLocation(program, "time");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  const apply = () => { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(size, W, H); gl.uniform1f(ratio, D); };
  // 그래픽 카드가 잠시 멈췄다 돌아와도 다시 그린다
  const onLost = (e: Event) => e.preventDefault();
  const onBack = () => { setup(); apply(); };
  cv.addEventListener("webglcontextlost", onLost);
  cv.addEventListener("webglcontextrestored", onBack);
  setup();

  return {
    fast: true,
    resize(w, h, dpr) { W = w || 1; H = h || 1; D = dpr; apply(); },
    draw(data, count, lamp, time = 0) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(lampAt, lamp?.x ?? 0, lamp?.y ?? 0, lamp?.r ?? 1, lamp?.on ?? 0); gl.uniform1f(clock, time % 1000);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * 4), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      cv.removeEventListener("webglcontextlost", onLost);
      cv.removeEventListener("webglcontextrestored", onBack);
    },
  };
}

function flat(cv: HTMLCanvasElement): DotPainter | null {
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  let W = 0, H = 0;
  return {
    fast: false,
    resize(w, h, dpr) { W = w; H = h; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#fff"; },
    draw(data, count) {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < count * 4; i += 4) {
        const r = data[i + 2];
        ctx.globalAlpha = data[i + 3];
        ctx.beginPath(); ctx.arc(data[i], data[i + 1], r, 0, Math.PI * 2); ctx.fill();
      }
    },
    dispose() {},
  };
}
