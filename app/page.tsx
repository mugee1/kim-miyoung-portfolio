import Link from "next/link";
import HeroFlow from "./components/HeroFlow";
import CaseScroll from "./components/CaseScroll";
import FooterLoop from "./components/FooterLoop";
import DotBridge from "./components/DotBridge";
import { SKU_NAME, WAU_NAME, BANDO_NAME } from "./components/cases";

/* 구성: docs/회의록_컨셉.md 3회차 정리 표 (2026-12-18) · 첫 화면 → 소개: 12/21 ∞ 스크롤로 바꿈 */

export default function Home() {
  return (
    <>
      {/* 1~2. 첫 화면 → 소개: ∞ 스크롤 (12/21, components/HeroFlow.tsx) — 첫 화면 · ∞ 클로즈업 · 큰 영문 · 오른쪽 설명 · 왼쪽 영문 + About */}
      <HeroFlow />

      {/* 3. 작업 — 화면 가득 (11회차: 첫 프로젝트는 작게 시작해 커지고, 다음 프로젝트가 위로 쌓임) */}
      <CaseScroll />
      <div id="work" className="cases">
        {/* 12/21 스꾸: 화면 가득 하이라이트 영상(약 15초 반복) + 영문 이름만. 누르면 상세 페이지 */}
        <article className="case case-grow case-reel" aria-labelledby="sku-title">
          <Link className="case-stage case-link" href="/work/sku" aria-label="스꾸 케이스 자세히 보기">
            <div className="case-media">
              <video className="case-reel-video" muted loop playsInline preload="metadata" poster="/video/sku_reel_wide.jpg" aria-hidden="true">
                <source media="(max-width: 760px)" src="/video/sku_reel_tall.mp4" type="video/mp4" />
                <source src="/video/sku_reel_wide.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="case-copy case-copy--name wrap">
              <h2 id="sku-title" className="case-name">{SKU_NAME}</h2>
              <span className="case-more" aria-hidden="true">View Project →</span>
            </div>
          </Link>
        </article>

        {/* 12/21 웨어아유: 스꾸와 같은 방식 — 화면 이미지로 만든 영상(약 14초) + 영문 이름만. 누르면 상세 */}
        <article className="case case-over case-reel" aria-labelledby="wau-title">
          <Link className="case-stage case-link" href="/work/wau" aria-label="웨어아유 케이스 자세히 보기">
            <div className="case-media">
              <video className="case-reel-video" muted loop playsInline preload="metadata" poster="/video/wau_reel_wide.jpg" aria-hidden="true">
                <source media="(max-width: 760px)" src="/video/wau_reel_tall.mp4" type="video/mp4" />
                <source src="/video/wau_reel_wide.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="case-copy case-copy--name wrap">
              <h2 id="wau-title" className="case-name case-name--long">{WAU_NAME}</h2>
              <span className="case-more" aria-hidden="true">View Project →</span>
            </div>
          </Link>
        </article>

        {/* 4. 반월당역 반도유보라 — 화면 비율에 따라 두 기기가 모두 보이는 사진을 선택. 상세 페이지는 아직 없음 */}
        <article id="ubora" className="case case-next" aria-labelledby="bando-title">
          <div className="case-stage">
            <div className="case-media">
              <picture className="ubora-mockup">
                <source media="(max-aspect-ratio: 57/100)" srcSet="/img/bando/ubora-tall.webp" />
                <source media="(aspect-ratio < 8/5), (max-height: 560px)" srcSet="/img/bando/ubora-square.webp" />
                <img src="/img/bando/ubora-wide.webp" loading="lazy" alt="책상 위 노트북과 거치대에 세운 휴대폰에 보이는 반월당역 반도유보라 분양 홈페이지" />
              </picture>
            </div>
            <div className="case-copy case-copy--name wrap">
              <h2 id="bando-title" className="case-name">{BANDO_NAME}</h2>
              <span className="case-more" aria-hidden="true">View Project →</span>
            </div>
          </div>
        </article>
      </div>

      {/* 5. 연락 = 푸터 (12/21 B안): 분양 목업 뒤 검은 여백 → Let's talk → 끝에서 더 내리면 ∞ 게이지가 차고 About으로. 멈추면 0으로 */}
      <section id="contact" className="contact contact--loop" aria-labelledby="contact-title">
        <div className="wrap contact-in">
          <h2 id="contact-title" className="contact-title">Let&apos;s talk.</h2>
          <FooterLoop />
        </div>
        {/* 12/21 아래 줄: 왼쪽 SNS(뚜따 계정 ddutta.saidso) · 가운데 이메일 */}
        <div className="wrap contact-bar">
          <div className="contact-sns">
            <a href="https://www.instagram.com/ddutta.saidso/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.threads.com/@ddutta.saidso" target="_blank" rel="noopener noreferrer">Threads</a>
          </div>
          <a className="mail" href="mailto:rlaaldud7361@gmail.com">rlaaldud7361@gmail.com</a>
          <div aria-hidden="true" />
        </div>
      </section>

      {/* 12/22 프로젝트 → 푸터: 분양 영상이 점으로 흩어졌다가 ∞로 모임 (B안). 섹션 밖에 둬야 영상 위에도 점이 보임 */}
      <DotBridge />
    </>
  );
}
