/*
  12/23 스플래시 A안 "휘어지는 선": 파란 점 → 곧은 선 → ∞, 가운데 점은 그대로 (My shape bends, my core holds.) 약 2.4초
  - 창을 열고 첫 화면으로 들어왔을 때 한 번만. 페이지 이동 · 새로고침 · #about 링크 · 움직임 줄이기에서는 안 나옴
  - 누르기 · 스크롤 · 키보드로 바로 넘어감
  - 화면이 그려지기 전에 정해야 깜빡이지 않아서, 리액트 대신 HTML에 넣은 짧은 스크립트가 <html data-splash>를 켜고 끔
    on = 그려지는 중 → held = ∞ 완성, 멈춘 그림 뒤에서 첫 화면의 점을 준비(HeroFlow) → out = 사라지는 중 → 없음 = 끝
    점 준비가 무거워서(처음 여는 브라우저에서 1초 넘게 멈춤) 선이 움직이는 동안에는 시작하지 않음
*/
const PATH = "M60 30 C45 8 15 8 15 30 C15 52 45 52 60 30 C75 8 105 8 105 30 C105 52 75 52 60 30Z"; // 푸터 게이지와 같은 ∞

const SCRIPT = `(function () {
  var d = document.documentElement, keys = ["pointerdown", "wheel", "touchmove", "keydown"];
  try { if (sessionStorage.getItem("splash")) return; sessionStorage.setItem("splash", "1"); } catch (e) { return; }
  if (location.pathname !== "/" || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function hold() {
    if (d.dataset.splash !== "on") return;
    d.dataset.splash = "held";
    dispatchEvent(new Event("splash-held"));
  }
  function out() {
    hold();
    if (d.dataset.splash !== "held") return;
    d.dataset.splash = "out";
    keys.forEach(function (k) { removeEventListener(k, out); });
    setTimeout(function () { delete d.dataset.splash; }, 550);
  }
  d.dataset.splash = "on";
  keys.forEach(function (k) { addEventListener(k, out, { passive: true }); });
  document.addEventListener("animationend", function (e) { if (e.animationName === "splash-bend") hold(); });
  addEventListener("hero-ready", out);
  setTimeout(out, 6000);
})();`;

export default function Splash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className="splash" aria-hidden="true">
        <div className="splash-mark">
          <svg viewBox="0 0 120 60"><path d={PATH} /></svg>
          <i />
        </div>
      </div>
    </>
  );
}
