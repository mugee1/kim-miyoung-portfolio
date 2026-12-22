"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/*
  구도 v2 — docs/힉스필드_프롬프트_질문.md 의 답 15개를 그대로 옮김
  ① 7장 이상 ② 반투명 유리 종이 ③ 가로 카드 ④ 살짝 휨 + 옅은 구김 ⑥ 네온 파란 선 ⑦ 종이를 관통하는 한 줄
  ⑧ 느슨한 더미 ⑨ 뒤에서 비치는 빛 ⑩ 완전한 검정 ⑪ 디자이너의 생각 속 ⑫ 비스듬히 옆에서 ⑬ 카메라가 종이 사이를 통과(?fly)
  ⑤ 종이 위 내용은 나중에 선택 → 지금은 비워 둠
*/
const N = 9, W = 3.2, H = 2.0;

function seeded(seed: number) { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

/* 옅은 구김: 꺾인 선 몇 개를 흐리게 그려 높낮이 지도로 씀 */
function creaseMap(seed: number) {
  const r = seeded(seed); const c = document.createElement("canvas"); c.width = 512; c.height = 320; const g = c.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 7; i++) {
    const x1 = r() * 512, y1 = r() * 320, a = r() * Math.PI, l = 140 + r() * 300;
    const v = r() > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},.28)`; g.lineWidth = 8 + r() * 14; g.lineCap = "round"; g.beginPath(); g.moveTo(x1, y1);
    g.lineTo(x1 + Math.cos(a) * l * 0.5 + (r() - 0.5) * 40, y1 + Math.sin(a) * l * 0.5); g.lineTo(x1 + Math.cos(a) * l, y1 + Math.sin(a) * l); g.stroke();
  }
  const out = document.createElement("canvas"); out.width = 512; out.height = 320; const o = out.getContext("2d")!;
  o.filter = "blur(6px)"; o.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(out); t.colorSpace = THREE.NoColorSpace; return t;
}

export default function PaperScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!; let raf = 0, alive = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fly = new URLSearchParams(location.search).has("fly");

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    const scene = new THREE.Scene(); scene.background = new THREE.Color("#000000");
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);

    /* ⑨ 뒤에서 비치는 빛: 불투명한 빛판(유리를 통과해 보이도록) + 뒤쪽 조명 */
    const backU = { c: { value: new THREE.Color("#dfe9ff") }, k: { value: 1.0 } };
    const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShaderMaterial({ uniforms: backU,
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 v;uniform vec3 c;uniform float k;void main(){float d=length((v-.5)*vec2(1.,1.25))*2.;float g=pow(max(0.,1.-d*2.2),2.2)*k;gl_FragColor=vec4(c*g*.42,1.);}" }));
    back.position.set(0, 0, -5); 
    const backLight = new THREE.PointLight(0xdfe9ff, 22, 30, 1.5); backLight.position.set(0, 0.2, -3.2); 
    scene.add(new THREE.AmbientLight(0xffffff, 0.08));

    /* ①②③④⑧ 반투명 유리 종이 9장, 느슨한 더미 */
    const pile = new THREE.Group(); scene.add(pile); pile.rotation.y = -0.62; scene.add(back); pile.add(backLight);
    const r = seeded(11);
    const sheets = Array.from({ length: N }, (_, i) => {
      const geo = new THREE.PlaneGeometry(W, H, 40, 26); const base = Float32Array.from(geo.attributes.position.array);
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#eef3ff"), transmission: 1, thickness: 0.06, ior: 1.42, roughness: 0.32, emissive: new THREE.Color("#8fa6ff"), emissiveIntensity: 0.035,
        metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15, specularIntensity: 0.8, side: THREE.DoubleSide,
        bumpMap: creaseMap(i * 7 + 3), bumpScale: 0.6, attenuationColor: new THREE.Color("#c9d6ff"), attenuationDistance: 1.4,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const home = new THREE.Vector3((r() - 0.5) * 1.1 + i * 0.06, (r() - 0.5) * 0.7, -2.0 + i * 0.5);
      const rot = new THREE.Euler((r() - 0.5) * 0.25, (r() - 0.5) * 0.35, (r() - 0.5) * 0.4);
      mesh.position.copy(home); mesh.rotation.copy(rot); pile.add(mesh);
      return { mesh, geo, base, home, rot, phase: r() * 6, bendAmt: 0.08 + r() * 0.12 };
    });

    /* ⑥⑦ 네온 파란 선: 더미 전체를 앞에서 뒤로 꿰뚫는 한 줄 */
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.2, -1.4, 3.2), new THREE.Vector3(-2.2, -0.5, 1.8), new THREE.Vector3(-0.3, 0.05, 0.4),
      new THREE.Vector3(0.6, 0.25, -0.8), new THREE.Vector3(2.0, 0.6, -2.4), new THREE.Vector3(4.6, 1.5, -4.6),
    ]);
    const tubeGeo = new THREE.TubeGeometry(path, 400, 0.012, 8, false);
    const neon = new THREE.Mesh(tubeGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.8, 2.4), toneMapped: false }));
    const halo = new THREE.Mesh(new THREE.TubeGeometry(path, 400, 0.05, 8, false),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.4, 1.2), transparent: true, opacity: 0.1, depthWrite: false, toneMapped: false }));
    pile.add(neon, halo);
    const total = tubeGeo.index!.count; neon.geometry.setDrawRange(0, 0); halo.geometry.setDrawRange(0, 0);
    const neonLight = new THREE.PointLight(0x6fa8ff, 8, 5, 2); pile.add(neonLight);

    const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.6, 0.85)); composer.addPass(new OutputPass());

    /* ⑫ 비스듬히 옆에서: 더미는 화면 오른쪽, 제목은 왼쪽 */
    const camHome = new THREE.Vector3(-3.6, 1.7, 10.5), look = new THREE.Vector3(-0.6, 0.1, -0.4);
    const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h;
      const m = w < 760; pile.position.set(m ? 0.2 : 2.2, m ? 1.2 : 0.0, m ? -1 : 0); camera.updateProjectionMatrix(); };
    resize(); addEventListener("resize", resize);
    const mouse = new THREE.Vector2(); const onMove = (e: PointerEvent) => mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    addEventListener("pointermove", onMove);

    /* ⑬ 카메라가 종이 사이를 통과 — 5초 반복 미리보기 (?fly) */
    const flyPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.8, 0.35, 4.2), new THREE.Vector3(-1.4, 0.2, 1.6), new THREE.Vector3(-1.1, 0.1, -0.2),
      new THREE.Vector3(-0.9, 0.05, -2.0), new THREE.Vector3(-0.6, 0.0, -3.6),
    ]);

    const clock = new THREE.Clock(); const born = performance.now();
    const tick = () => {
      if (!alive) return; const t = clock.getElapsedTime();
      const k = Math.min(1, (performance.now() - born - 600) / 2600); const e = k <= 0 ? 0 : 1 - Math.pow(1 - k, 3);
      const draw = reduce ? total : Math.floor((total * e) / 3) * 3; neon.geometry.setDrawRange(0, draw); halo.geometry.setDrawRange(0, draw);
      neonLight.position.copy(path.getPointAt(Math.min(0.999, Math.max(0.001, reduce ? 0.5 : e * 0.999))));

      sheets.forEach((s) => {
        const a = s.geo.attributes.position.array as Float32Array, b = s.base;
        for (let i = 0; i < a.length; i += 3) { const u = b[i] / W, v = b[i + 1] / H;
          a[i + 2] = s.bendAmt * (u * u * 2 - v * 0.6) + (reduce ? 0 : Math.sin(t * 0.6 + s.phase + u * 2.2) * 0.025); }
        s.geo.attributes.position.needsUpdate = true; s.geo.computeVertexNormals();
        if (!reduce) { s.mesh.position.y = s.home.y + Math.sin(t * 0.45 + s.phase) * 0.04; s.mesh.rotation.z = s.rot.z + Math.sin(t * 0.3 + s.phase) * 0.015; }
      });

      { const dir = new THREE.Vector3().subVectors(pile.position, camera.position).normalize(); back.position.copy(dir.multiplyScalar(5)); back.lookAt(camera.position); }
      if (fly) { const p = (t % 5) / 5; camera.position.copy(flyPath.getPointAt(p).add(pile.position));
        camera.lookAt(flyPath.getPointAt(Math.min(1, p + 0.08)).add(pile.position).add(new THREE.Vector3(0.6, 0, 0))); }
      else { camera.position.set(camHome.x + mouse.x * 0.5, camHome.y + mouse.y * 0.3, camHome.z); camera.lookAt(look); }
      composer.render(); raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", resize); removeEventListener("pointermove", onMove); composer.dispose(); renderer.dispose(); pm.dispose(); };
  }, []);

  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
