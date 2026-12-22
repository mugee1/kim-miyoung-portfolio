import FooterLoop from "../components/FooterLoop";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BANDO_NAME, SKU_NAME, WAU_NAME } from "../components/cases";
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
    description: "아파트 분양·기업 홈페이지부터 웹앱, 프로모션 배너, 광고 소재까지 디자인했습니다. 여러 홈페이지의 메인 시안과 디자인 가이드를 맡았고, 개발 화면 검수와 오픈 후 관리까지 했습니다.",
  },
  {
    period: "2019.08 — 2020.05",
    name: "리미티드제로",
    role: "10개월",
    description: "한국과 베트남의 채용 플랫폼에서 정보 구조와 사용자 흐름을 설계하고 디자인 시스템을 만들었습니다.",
  },
];

const education: Entry[] = [
  {
    period: "2026.10 — 현재",
    name: "원티드랩 AI 네이티브 커리어캠프",
    description: "AI로 스꾸의 화면을 직접 구현하고 팀원들과 함께 배포했습니다.",
  },
  {
    period: "2025.12 — 2026.05",
    name: "UX/UI 디자인 부트캠프",
    description: "웨어아유 팀에서 사용자 조사와 테스트에 참여하고 디자인 시스템 구축을 이끌었습니다.",
  },
  {
    period: "2023.03 — 2025.08",
    name: "한국방송통신대학교",
    role: "컴퓨터과학 전공",
    description: "개발자와 구현 방법을 구체적으로 논의하고 싶어 재직 중에 공부를 시작했습니다.",
  },
  {
    period: "2018.12 — 2019.06",
    name: "그린컴퓨터디자인학원",
    role: "웹디자인기능사 과정",
  },
];

const decisions = [
  {
    project: BANDO_NAME, image: "/img/about/decide-01-shared-standard-v3.webp", href: "/#ubora",
    title: "기준을 먼저 공유합니다",
    body: "분양 사이트의 메인 시안을 맡으며 디자인 가이드를 만들었습니다. 팀원이 만든 서브 페이지와 개발 화면도 같은 기준으로 검토했습니다.",
  },
  {
    project: WAU_NAME, image: "/img/about/decide-02-user-reactions-v3.webp", href: "/work/wau",
    title: "숫자와 반응을 함께 봅니다",
    body: "테스트에 참여한 5명 모두 코디 진단을 마쳤지만, 3명은 상품 추천을 광고로 여겼습니다. 팀과 함께 진단 근거를 먼저 보여 주도록 순서를 바꿨습니다.",
  },
  {
    project: SKU_NAME, image: "/img/about/decide-03-device-test-v4.webp", href: "/work/sku",
    title: "실제 기기에서 확인합니다",
    body: "자동 검사를 통과했지만, 아이폰에서 키보드를 열자 스노우볼이 작아졌습니다. 크기를 유지한 채 화면 전체를 올리는 방식을 제안했습니다.",
  },
];

const steps = [
  { when: "Then", title: "이유를 말하지 못했습니다", body: "구현이 어렵겠다는 말에 시안을 다시 그렸는데 고객은 처음 안을 골랐습니다. 저는 처음 안이 왜 더 나은지 설명하지 못했습니다." },
  { when: "So", title: "모르는 것부터 배웠습니다", body: "구현을 알고 싶어서 회사에 다니며 컴퓨터과학을 전공했습니다. 사용자를 알고 싶어서 조사와 테스트도 배웠습니다." },
  { when: "Now", title: "이제 이유를 말할 수 있습니다", body: "사용자 반응을 보고 개발자와 확인한 다음 시안을 정합니다. 그래서 왜 이 화면인지 설명할 수 있습니다." },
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
              <p className="ab-float"><span>처음 자리로 돌아왔지만</span> <span>이제는 이유를 압니다.</span></p>
              <a className="cue" href="#intro">SCROLL TO EXPLORE <i aria-hidden="true">↓</i></a>
            </div>
          </div>

          <div className="ab-intro" id="intro">
            <div className="ab-story">
              <p className="ab-line"><span lang="en">Product Designer</span><strong>김미영</strong></p>
              <h2>제 마음에 드는 시안도<br />한 번 더 묻고 정합니다.</h2>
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
          {decisions.map(({ project, image, href, title, body }, i) => (
            <Link key={project} className="ab-case" href={href}>
              <div className="ab-index"><span aria-hidden="true">0{i + 1}</span>{project}</div>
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
      <section id="contact" className="contact contact--loop" aria-labelledby="contact-title">
        <div className="wrap contact-in">
          <h2 id="contact-title" className="contact-title">Let&apos;s talk.</h2>
          <FooterLoop to="/work" name="Work" />
        </div>
        <div className="wrap contact-bar">
          <div className="contact-sns">
            <a href="https://www.instagram.com/ddutta.saidso/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.threads.com/@ddutta.saidso" target="_blank" rel="noopener noreferrer">Threads</a>
          </div>
          <a className="mail" href="mailto:rlaaldud7361@gmail.com">rlaaldud7361@gmail.com</a>
          <div aria-hidden="true" />
        </div>
      </section>
    </>
  );
}
