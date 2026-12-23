import FooterLoop from "../components/FooterLoop";
import ContactSection from "../components/ContactSection";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AboutMotion from "./AboutMotion";
import ribbon from "./ribbon.webp";

export const metadata: Metadata = {
  title: "About",
  description: "Product Designer 김미영의 실무 경험과 배움, 세 프로젝트에서 디자인을 결정한 과정을 소개합니다.",
};

type Entry = {
  period: string;
  name: string;
  role?: string;
  description?: string;
};

const experience: Entry[] = [
  {
    period: "2020.10 — 2025.03",
    name: "디지털스튜디오일오삼",
    role: "4년 6개월",
    description: "에이전시에서 고객사의 아파트 분양·기업 홈페이지 메인 시안을 맡았습니다. 디자인 가이드에 맞춰 팀원의 서브 페이지를 검수하고, 개발된 화면을 확인하며 CSS와 기초 PHP를 직접 고쳤습니다. 웹앱, 프로모션 배너, 광고 소재도 디자인했고 오픈 후 관리까지 했습니다.",
  },
  {
    period: "2019.08 — 2020.05",
    name: "리미티드제로",
    role: "10개월",
    description: "한국과 베트남 채용 플랫폼을 만들며 국내외 채용 서비스를 비교해 핵심 기능을 정리했습니다. 다국어 환경에 맞춰 정보 구조와 사용자 흐름을 정리하고, 화면 설계와 기능 정의서를 작성해 개발자와 함께 확인했습니다.",
  },
];

const education: Entry[] = [
  {
    period: "2026.10 — 현재",
    name: "원티드랩 AI 네이티브 커리어캠프",
    description: "Claude Code로 화면을 구현하고, n8n으로 반복 업무를 자동화하는 방법을 배웠습니다. 디자인 규칙을 문서로 정리해 AI에 전달하고, 결과를 실제 기기에서 확인하며 고치는 과정을 익혔습니다.",
  },
  {
    period: "2025.12 — 2026.05",
    name: "UX/UI 디자인 부트캠프",
    description: "설문과 인터뷰로 문제를 찾고, 정보 구조와 사용자 흐름을 설계하는 방법을 배웠습니다. Figma로 디자인 시스템과 프로토타입을 만들고, 사용성 테스트 결과로 화면을 고치는 과정까지 익혔습니다.",
  },
  {
    period: "2023.03 — 2025.08",
    name: "한국방송통신대학교",
    role: "컴퓨터과학 전공 · 졸업",
    description: "개발자와 구현 방법을 구체적으로 논의하고 싶어 재직 중에 입학해 2025년에 졸업했습니다.",
  },
  {
    period: "2018.12 — 2019.06",
    name: "웹디자인기능사 과정 수료",
    role: "그린컴퓨터디자인학원",
    description: "Photoshop과 Illustrator로 시안을 만들고, HTML·CSS로 웹표준에 맞는 반응형 웹을 제작하는 방법을 배웠습니다. 2019년 8월에 웹디자인기능사 자격을 취득했습니다.",
  },
];

const decisions = [
  {
    label: "Set the standard", image: "/img/about/decide-01-shared-standard-v3.webp", href: "/#ubora",
    title: "함께 볼 기준부터 만듭니다",
    body: "분양 사이트는 메인 시안이 정해지면 여러 사람이 서브 페이지를 나눠 만듭니다. 화면마다 달라지지 않도록 디자인 가이드를 만들고, 팀원의 작업과 개발된 화면을 같은 기준으로 확인했습니다.",
  },
  {
    label: "Find the reason", image: "/img/about/decide-02-user-reactions-v3.webp", href: "/work/wau",
    title: "없애기 전에 이유를 찾습니다",
    body: "웨어아유 테스트에서 5명 중 3명이 상품 추천을 광고로 여겼습니다. 추천을 없애는 대신, 진단 근거보다 먼저 나온 것이 문제라고 보고 팀과 함께 순서를 뒤로 옮겼습니다.",
  },
  {
    label: "Test it for real", image: "/img/about/decide-03-device-test-v4.webp", href: "/work/sku",
    title: "검사를 통과해도 직접 열어 봅니다",
    body: "스꾸는 자동 검사를 통과했지만, 아이폰에서 로그인 칸을 누르자 키보드 때문에 스노우볼이 작아졌습니다. 스노우볼 크기는 그대로 두고 화면 전체를 위로 올리자고 제안했습니다.",
  },
];

const steps = [
  { when: "Code", title: "개발자와 구체적으로 이야기합니다", body: "실무에서 HTML과 CSS를 직접 수정했고, 회사에 다니며 컴퓨터과학을 공부했습니다. 시안의 의도와 구현 방법을 함께 이야기합니다." },
  { when: "User", title: "사용자의 반응을 근거로 정합니다", body: "UX/UI 과정에서 팀과 함께 81명에게 설문하고 9명을 인터뷰했습니다. 사용자 테스트의 결과로 화면을 고쳤습니다." },
  { when: "AI", title: "시안에서 출시까지 함께합니다", body: "Claude Code로 스꾸의 화면을 직접 구현했습니다. 팀과 함께 앱인토스에 출시해 100명이 이용했습니다. AI가 만든 결과도 직접 써 보며 확인합니다." },
];

function Timeline({ entries }: { entries: Entry[] }) {
  return (
    <ol className="ab-timeline">
      {entries.map(({ period, name, role, description }) => (
        <li key={name}>
          <span className="ab-period">{period}</span>
          <h3>{name}{role && <span>{role}</span>}</h3>
          {description && <p>{description}</p>}
        </li>
      ))}
    </ol>
  );
}

export default function About() {
  return (
    <>
      <AboutMotion>
        <header className="ab-hero">
          <div className="ab-track">
            <div className="ab-stage">
              <Image className="ab-ribbon" src={ribbon} alt="" unoptimized />
              <canvas className="fl-canvas" aria-hidden="true" />
              <h1 lang="en">About me</h1>
              <p className="ab-float"><span>사용자가 막힌 곳을 찾아</span> <span>쉬운 화면으로 풀어냅니다.</span></p>
              <a className="cue" href="#intro">SCROLL TO EXPLORE <i aria-hidden="true">↓</i></a>
            </div>
          </div>

          <div className="ab-intro" id="intro">
            <div className="ab-story">
              <p className="ab-line"><span lang="en">Product Designer</span><strong>김미영</strong></p>
              <h2>실무를 하며 부족했던 것을<br />하나씩 배워 채웠습니다.</h2>
            </div>
            <ol className="ab-steps">
              {steps.map(({ when, title, body }) => (
                <li key={when}>
                  <span lang="en">{when}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </header>

        <div className="ab-history">
          <section aria-labelledby="experience">
            <h2 className="ab-heading" id="experience" lang="en">Experience</h2>
            <Timeline entries={experience} />
          </section>
          <section className="ab-education" aria-labelledby="education">
            <h2 className="ab-heading" id="education" lang="en">Education</h2>
            <Timeline entries={education} />
          </section>
        </div>

        <section className="ab-decisions" aria-labelledby="decisions">
          <h2 className="ab-heading" id="decisions" lang="en">How I decide</h2>
          {decisions.map(({ label, image, href, title, body }, i) => (
            <Link key={label} className="ab-case" href={href}>
              <div className="ab-index" lang="en"><span aria-hidden="true">0{i + 1}</span>{label}</div>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
              <div className="ab-screen">
                <Image src={image} fill alt="" sizes="(max-width: 900px) 92vw, 26vw" />
              </div>
            </Link>
          ))}
        </section>
      </AboutMotion>

      {/* 12/23 푸터는 첫 화면 · Work와 같은 Let's talk. 다 차면 Work로 */}
      <ContactSection><FooterLoop to="/work" name="Work" /></ContactSection>
    </>
  );
}
