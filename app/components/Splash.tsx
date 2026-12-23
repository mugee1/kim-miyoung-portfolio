/*
  12/23 여는 장면 "은박에서 물러나기"를 첫 접속에만 켜고 끔. 그림은 첫 화면의 은박 자체(HeroFlow.tsx의 opening)
  - 창을 열고 첫 화면으로 들어왔을 때 한 번만. 페이지 이동 · 새로고침 · #about 링크 · 움직임 줄이기에서는 안 나옴
  - 누르기 · 스크롤 · 키보드로 빨리 넘어감
  - 화면이 그려지기 전에 정해야 글자가 깜빡이지 않아서, 리액트 대신 HTML에 넣은 짧은 스크립트가 <html data-splash>를 켜고 끔
    on = 은박만 보임(상단 바와 글자는 숨김) → out = 글자가 들어오는 중 → 없음 = 끝
  - 은박이 준비되지 않아도 6초 뒤에는 글자가 나옴
*/
const SCRIPT = `(function () {
  var d = document.documentElement, keys = ["pointerdown", "wheel", "touchmove", "keydown"];
  try { if (sessionStorage.getItem("splash")) return; sessionStorage.setItem("splash", "1"); } catch (e) { return; }
  if (location.pathname !== "/" || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function skip() { dispatchEvent(new Event("splash-skip")); }
  function out() {
    if (d.dataset.splash !== "on") return;
    d.dataset.splash = "out";
    keys.forEach(function (k) { removeEventListener(k, skip); });
    setTimeout(function () { delete d.dataset.splash; }, 1300);
  }
  d.dataset.splash = "on";
  keys.forEach(function (k) { addEventListener(k, skip, { passive: true }); });
  addEventListener("splash-text", out);
  setTimeout(out, 6000);
})();`;

export default function Splash() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
