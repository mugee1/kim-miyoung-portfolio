import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ReelVideo from "../../components/ReelVideo";
import { SKU_NAME, nextProject } from "../../components/cases";
import ScrollVars from "../../components/ScrollVars";
import FooterLoop from "../../components/FooterLoop";
import ContactSection from "../../components/ContactSection";
import TextDrift from "../../components/TextDrift";
import "../detail.css";
import "../case.css";
import "../color.css";
import ThemeBand from "./ThemeBand";

/* 스꾸 상세 (12/22 자세한 구성으로 바꿈, 회의록 21회차). 움직임은 첫 영상이 줄어드는 것과 글자 반응(TextDrift) 둘. 근거 = 2차 폴더 PRD · DESIGN · FEEDBACK · 위임 로그. 12/23 웨어아유 흐름에 맞춤: 완성 화면을 결정 뒤로, 버린 안 추가 */
export const metadata: Metadata = {
  title: `${SKU_NAME} — 스꾸 케이스`,
  description: "생일·연말에 친구들이 남긴 메시지를 3D 스노우볼 속 장식으로 모아 주는 웹 서비스",
};

const IMG = "/img/sku";
type Shot = { k: string; t?: string; src: string; w: number; h: number; alt: string };

const facts = [["Period", "2026.11.25 – 12.01"], ["Team", "3명"], ["Role", "UX/UI 화면 구현\u00a0· UX 라이팅\u00a0· DESIGN.md로 일관성 관리"], ["Tools", "Figma · Claude Code · Next.js"], ["My Part", "만들기 · 장식 달기 · 메시지 읽기 · 로그인 · 404 화면"], ["Launch", "웹 · 앱인토스(토스 미니앱)"]];

const survey = [
  ["8", "/ 15명", "받은 축하 메시지를 다시 찾아본 적이 없어요"],
  ["7", "/ 8명", "그 이유는 “다시 볼 계기가 없다”예요"],
  ["3.9", "/ 5점", "스노우볼 속 장식으로 모인다면 받고 싶은 마음 (14명 평균)"],
];

const essence = [
  ["Globe First", "주인공은 3D 스노우볼", "버튼은 스노우볼보다 눈에 띄지 않게 하고, 글자는 어디에 놓여도 읽히게 했어요."],
  ["Same on Mobile", "휴대폰에서도 같은 경험", "PC 1440px 화면을 기준으로 잡고, 같은 구조를 휴대폰 크기에 맞췄어요."],
  ["Warm Winter Night", "포근한 겨울밤", "어두운 밤하늘 위에서 유리 스노우볼과 따뜻한 불빛이 돋보이게 했어요."],
  ["Always Visible", "고를 것은 항상 보이게", "선택지를 한 번 더 눌러야 보이게 숨기지 않았어요."],
];

const themes: Shot[] = [
  { k: "생일", src: "hi/phone-birthday.webp", w: 1248, h: 2610, alt: "케이크가 든 생일 스노우볼 화면" },
  { k: "크리스마스", src: "hi/phone-home.webp", w: 1248, h: 2610, alt: "트리가 든 크리스마스 스노우볼 화면" },
  { k: "새해", src: "hi/phone-newyear.webp", w: 1248, h: 2610, alt: "양과 한옥 마당이 든 새해 스노우볼 화면" },
];

const kit: [string, string, string, number, number][] = [
  ["Dock", "hi/part-dock.webp", "버튼을 아래에 모은 어두운 유리 도크", 1128, 522],
  ["Nameplate", "hi/part-nameplate.webp", "받침대 명판이 곧 이름 입력칸", 798, 354],
  ["Button", "hi/part-button.webp", "빨간 주 버튼은 한 화면에 하나", 1122, 414],
];

const flow = [
  ["Make", "만들기", "주인이 테마를 고르고 스노우볼을 꾸며요. 명판에 이름을 적고 ID와 비밀번호를 정해요."],
  ["Send", "보내기", "링크를 복사하거나 카카오톡으로 보내요."],
  ["Hang", "달기", "친구가 가입 없이 들어와 장식의 모양과 색을 고르고 메시지를 써요."],
  ["Read", "읽기", "주인이 장식을 눌러 메시지를 읽어요. 메시지 내용은 주인만 볼 수 있어요."],
];

const screens: Shot[] = [
  { k: "시작", src: "hi/phone-home.webp", w: 1248, h: 2610, alt: "스꾸 시작 화면" },
  { k: "꾸미기", src: "hi/phone-decorate.webp", w: 1248, h: 2610, alt: "트리 색을 고르는 꾸미기 화면" },
  { k: "이름 적기", src: "hi/phone-plate.webp", w: 1248, h: 2610, alt: "명판에 이름을 적는 화면" },
  { k: "장식 고르기", src: "hi/phone-pick.webp", w: 1248, h: 2610, alt: "친구가 장식의 모양과 색을 고르는 화면" },
  { k: "도착", src: "hi/phone-owner.webp", w: 1248, h: 2610, alt: "장식이 도착한 주인 화면" },
  { k: "메시지 읽기", src: "hi/phone-read.webp", w: 1248, h: 2610, alt: "장식을 눌러 메시지를 읽는 화면" },
];

/* 결정마다 고민 → 결정 → 이유 순서. 화면은 차이가 가장 잘 보이는 두 장만 */
const decisions: { h: string; rows: [string, string][]; layout: string; shots: Shot[]; points?: [string, string][] }[] = [
  {
    h: "명판이 곧 이름 입력칸",
    rows: [
      ["고민", "이름을 아래쪽 카드에 적게 할까, 받침대 명판에 바로 적게 할까?"],
      ["결정", "명판에 바로 적고, 버튼은 아래 도크에 모으기"],
      ["이유", "누구의 스노우볼인지 바로 보이고, 버튼이 스노우볼을 가리지 않아요. 팀 의견을 듣고 시안 A의 도크와 시안 B의 명판을 모아 시안 C를 제안했고, 이 안이 최종 화면이 됐어요."],
    ],
    layout: "trio",
    shots: [
      { k: "시안 A", t: "이름을 아래쪽 카드에 적어요.", src: "hi/figma-A.webp", w: 2880, h: 2048, alt: "아래쪽 카드에 이름을 적는 시안 A" },
      { k: "시안 B", t: "이름을 받침대 명판에 적어요.", src: "hi/figma-B.webp", w: 1440, h: 1024, alt: "받침대 명판에 이름을 적는 시안 B" },
      { k: "완성", t: "이름을 명판에 바로 적어요.", src: "hi/phone-plate.webp", w: 1248, h: 2610, alt: "명판이 이름 입력칸인 완성 화면" },
    ],
  },
  {
    h: "입력칸은 입력칸처럼 보이게",
    rows: [
      ["고민", "명판에 이름을 적을 수 있다는 것을 사람들이 알아채지 못했어요."],
      ["결정", "명판 안에 밝은 칸을 넣고, 비어 있으면 말풍선으로 안내하기"],
      ["이유", "만든 사람 눈에는 입력칸이어도, 처음 보는 사람에게는 그냥 글자일 수 있어요."],
    ],
    layout: "half",
    shots: [
      { k: "1차 피드백 때", t: "명판이 글자처럼 보여요.", src: "feedback-nameplate.webp", w: 640, h: 1388, alt: "명판이 글자처럼 보이던 1차 피드백 때 화면" },
      { k: "완성", t: "밝은 칸이 있어 적는 곳이 보여요.", src: "hi/phone-plate.webp", w: 1248, h: 2610, alt: "명판 안에 밝은 입력칸이 있는 완성 화면" },
    ],
  },
  {
    h: "고를 것은 항상 보이게",
    rows: [
      ["고민", "휴대폰의 좁은 화면에서 꾸밀 곳과 선택지를 어떻게 함께 보여 줄까?"],
      ["결정", "도크를 두 개로 나눠 누르지 않아도 선택지가 보이게 하기"],
      ["버린 안", "꾸밀 곳을 누르면 선택지가 아래에서 올라오는 방식. 직접 써 보니 정렬이 맞지 않고 선택지가 눈에 띄지 않았어요."],
      ["남긴 규칙", "디자인 규칙 문서의 원칙 4 “고를 것은 항상 보이게”가 됐어요."],
    ],
    layout: "points",
    shots: [{ k: "완성", src: "hi/phone-decorate.webp", w: 1248, h: 2610, alt: "도크 두 개가 항상 보이는 휴대폰 꾸미기 화면" }],
    points: [
      ["위 도크는 꾸밀 곳", "트리, 소품, 받침대, 눈 색깔 중에서 골라요."],
      ["아래 도크는 선택지", "고른 곳의 색과 모양이 바로 보여요."],
      ["두 도크는 같은 너비", "양 끝을 맞춰 한 묶음으로 보이게 했어요."],
    ],
  },
  {
    h: "스노우볼은\n작아지지 않게",
    rows: [
      ["고민", "아이폰에서 로그인 칸을 누르면 키보드가 올라오면서 스노우볼이 작아졌어요."],
      ["결정", "스노우볼을 줄이지 않고 화면 전체를 올리기"],
      ["버린 안", "입력 카드만 올리기. AI의 숫자 검사는 통과했지만, 아이폰에서 보니 카드가 스노우볼을 가리고 제목도 사라졌어요."],
      ["남긴 규칙", "디자인 규칙 문서에 “스노우볼 크기 유지”를 추가했어요."],
    ],
    layout: "half",
    shots: [
      { k: "고치기 전", t: "키보드 때문에 스노우볼이 작아졌어요.", src: "iphone-login-shrunk.webp", w: 920, h: 2000, alt: "키보드가 올라와 스노우볼이 작아진 로그인 화면" },
      { k: "고친 뒤", t: "스노우볼 크기를 그대로 유지해요.", src: "hi/login.webp", w: 1170, h: 1524, alt: "스노우볼 크기를 유지한 로그인 화면" },
    ],
  },
  {
    h: "생일만 밝은 화면으로",
    rows: [
      ["고민", "세 테마의 주 버튼을 모두 금색으로 바꿀까, 생일만 밝은 화면으로 바꿀까?"],
      ["결정", "생일만 밝게 바꾸고, 버튼의 모양과 자리는 그대로 두기"],
      ["이유", "색만 바꿔 일관성을 지켰어요. 코랄 위 흰 글자는 대비가 2.5:1이라 읽기 어려워서, 5.0:1인 남색 글자를 썼어요."],
    ],
    layout: "pair",
    shots: [
      { k: "A안", t: "어두운 도크에 금색 버튼을 올렸어요.", src: "hi/phone-birthday-gold.webp", w: 1248, h: 2610, alt: "어두운 도크에 금색 주 버튼이 있는 생일 화면 A안" },
      { k: "완성", t: "밝은 도크에 코랄 버튼과 남색 글자를 올렸어요.", src: "hi/phone-birthday.webp", w: 1248, h: 2610, alt: "밝은 도크에 코랄 주 버튼이 있는 완성된 생일 화면" },
    ],
  },
  {
    h: "다른 테마가 있다는 걸\n알 수 있게",
    rows: [
      ["고민", "앱인토스로 들어온 사람은 생일과 새해 테마가 있는지 알기 어려웠어요. 그렇다고 버튼을 늘리면 휴대폰 화면이 복잡해졌어요."],
      ["결정", "버튼 하나에 테마 이름을 붙이고, 안내를 잠깐 띄우기"],
      ["버린 안", "항상 보이는 탭. 다섯 가지 안 중 가장 직관적이었지만, 휴대폰에서는 버튼이 너무 많아 보였어요."],
      ["이유", "버튼을 늘리지 않아도, 지금 테마의 이름과 다른 테마가 있다는 것이 보여요."],
    ],
    layout: "pair is-top",
    shots: [
      { k: "A안", t: "탭이 항상 보이지만 버튼이 많아 보여요.", src: "hi/phone-tabs.webp", w: 1248, h: 2610, alt: "테마 탭이 항상 보이는 A안" },
      { k: "완성", t: "이름을 붙인 버튼 하나와 안내 말풍선이에요.", src: "hi/phone-home.webp", w: 1248, h: 2610, alt: "이름을 붙인 버튼과 안내 말풍선이 있는 완성 화면" },
    ],
  },
  {
    h: "“39 / 39” 표시는 빼기",
    rows: [
      ["고민", "장식 39개가 다 차면 나오던 “완성 · 39 / 39”가 달성해야 하는 목표처럼 보였어요."],
      ["결정", "숫자를 빼고 “마음으로 가득 찼어요”라는 제목과 종이 조각으로 축하하기"],
      ["이유", "마음을 모으는 서비스의 취지와 맞지 않았어요. 팀에 먼저 공유하고 동의를 받았어요."],
    ],
    layout: "none",
    shots: [],
  },
];

const steps = [
  ["11.25", "디자인 규칙 · 시안 · 첫 구현", "질문 10개에 답하며 규칙을 정하고, 시안 A · B · C를 비교해 C로 화면을 만들었어요."],
  ["11.26", "1차 피드백 반영", "맡은 15건 중 13건을 고치고, 2건은 이유를 적고 그대로 뒀어요."],
  ["11.27 – 12.01", "휴대폰에서 보며 다듬기", "세 테마를 휴대폰에서 확인하고, 생일 화면과 테마 버튼, 로그인 화면을 고쳤어요."],
  ["출시", "웹 · 앱인토스", "웹에 먼저 배포하고 토스 미니앱으로도 출시했어요. 앱인토스 심사에서 겹친 뒤로 가기 버튼과 자체 로그인 때문에 두 번 반려됐고, 팀이 토스 앱의 기준에 맞게 고쳤어요."],
];

const numbers = [
  ["이름 입력칸 치우침", "32px", "0px"],
  ["작은 링크를 누를 수 있는 높이", "28px", "44px"],
  ["화면 81개에서 찾은 겹침", "1건", "0건"],
  ["생일 3D 모델 용량", "1.6MB", "450KB"],
];

const work = [
  ["질문 10개를 하고, 내 답을 색 · 글꼴 · 컴포넌트 규칙으로 정리", "질문에 직접 답하고, 정하지 못한 강조색은 초안으로 남김"],
  ["Figma에 색 변수 13개와 컴포넌트, 시안마다 화면 4장 생성", "구성안 3개 중 A를 고르고, 팀 의견을 모아 C를 제안"],
  ["화면 크기 9가지 × 단계 9개, 화면 81개의 겹침을 자동 검사", "검사가 놓친 입력칸 치우침과 명판이 라벨을 덮는 문제를 찾음"],
  ["글자와 바탕의 대비를 계산하고 색 비교 화면 제작", "생일 테마의 버튼 색과 명판 색을 결정"],
];

const learned = [
  ["AI 검사를 통과해도 내 휴대폰에서 직접 봐야 해요.", "PC 흉내와 자동 캡처는 아이폰에서 보이는 것과 달랐어요."],
  ["두 안을 비교하려면 무엇만 바꿀지 먼저 정해야 해요.", "나머지를 같게 두어야 차이가 보여요."],
  ["테스트한 날 바로 기록해야 해요.", "팀끼리 테스트하며 고칠 점을 찾아 고쳤지만, 무엇을 고쳤는지 기록이 남지 않았어요."],
];

const Head = ({ en, ko }: { en: string; ko?: string }) => <header className="sd-head"><h2 lang="en">{en}</h2>{ko && <p>{ko}</p>}</header>;
const Phone = ({ s, sizes }: { s: Shot; sizes: string }) => <figure><Image quality={90} src={`${IMG}/${s.src}`} alt={s.alt} width={s.w} height={s.h} sizes={sizes} /><figcaption>{s.k}</figcaption></figure>;

export default function SkuCase() {
  return (
    <>
    <article className="dt sd">
      <ScrollVars />
      <TextDrift />
      <section className="dt-hero" data-p>
        <div className="dt-hero-pin"><div className="dt-hero-card"><ReelVideo name="sku_reel" /></div></div>
      </section>

      <section className="dt-intro">
        <div>
          <h1><span lang="en">{SKU_NAME}</span> : <span className="dt-ko">스꾸</span></h1>
          <p>생일과 연말에 받은 축하 메시지는 단톡방에서 금방 흘러가요. 스꾸는 그 마음을 스노우볼 하나에 모아 두는 3D 롤링페이퍼예요.</p>
          <p>생일 · 크리스마스 · 새해 중 하나를 골라 스노우볼을 꾸미고 링크를 보내면, 친구들이 가입 없이 들어와 메시지를 담은 장식을 달아 줘요. 장식이 하나씩 늘면서 스노우볼도 점점 채워져요.</p>
          <p>주인은 장식을 눌러 메시지를 읽고, 스노우볼을 손으로 돌려 보거나 휴대폰을 흔들어 눈을 내릴 수 있어요. 마음에 드는 순간은 이미지로 저장할 수 있어요.</p>
        </div>
        <Image quality={90} src={`${IMG}/hi/phone-home.webp`} alt="스꾸 홈 화면" width={1248} height={2610} sizes="(max-width: 760px) 76vw, 420px" />
        <dl className="dt-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>

      <section className="sd-state">
        <p>다시 볼 계기가 없던 메시지를<br />보관하고 싶은 장면으로</p>
      </section>

      <section className="sd-sec">
        <Head en="Background" ko="단톡방 인사는 금방 흘러가고, 온라인 롤링페이퍼는 글 목록에 가까워 다시 꺼내 보지 않게 돼요. 팀이 캠프 동기 15명에게 물어본 결과도 그랬어요. 그래서 메시지가 모여 하나의 장면이 되는 경험을 목표로 잡았어요." />
        <dl className="sd-big">{survey.map(([n, u, t]) => <div key={t}><dt>{t}</dt><dd>{n}<small>{u}</small></dd></div>)}</dl>
      </section>

      <section className="sd-sec">
        <Head en="Design Essence" ko="화면을 그리기 전에 디자인 규칙부터 정했어요. 모든 화면은 이 네 가지를 기준으로 만들었어요." />
        <ol className="sd-rows">{essence.map(([en, ko, t], i) => <li key={en}><i>0{i + 1}</i><b lang="en">{en}</b><div><strong>{ko}</strong><p>{t}</p></div></li>)}</ol>
      </section>

      <section className="sd-scene">
        <Image quality={90} className="sd-scene-bg" src={`${IMG}/village-web.webp`} alt="" fill sizes="100vw" />
        <Head en="One Globe, Three Themes" ko="구조는 하나로 두고 테마마다 모델과 장식, 배경, 음악이 달라져요." />
        <div className="sd-themes">{themes.map((s) => <Phone key={s.k} s={s} sizes="(max-width: 760px) 30vw, 300px" />)}</div>
        <p className="sd-credit">3D 장면은 팀원 A와 B가 중심이 되어 만들었고, 저는 생일 스노우볼 모델을 다듬었어요.</p>
      </section>

      <section className="sd-sec">
        <Head en="Visual Guide" />
        <h3 lang="en">Typeface</h3>
        <div className="sd-type">
          <p className="sd-aa" aria-hidden="true">가나다</p>
          <div><strong>Pretendard</strong><p>본문 400 · 안내 500 · 보조 버튼 600 · 제목과 주 버튼 700</p><p>글꼴은 하나만 쓰고 굵기로 순서를 나눴어요. 휴대폰에서도 입력칸 글자는 16px보다 작게 줄이지 않아요.</p></div>
        </div>
        <h3 lang="en">Color</h3>
        <p className="sd-lead">버튼과 도크의 자리는 그대로 두고, 테마에 따라 색만 바꿨어요. 테마를 바꾸거나 색을 눌러 보세요.</p>
        <ThemeBand />
        <h3 lang="en">Interface Kit</h3>
        <div className="sd-kit">{kit.map(([n, src, t, w, h]) => <figure key={n}><Image quality={90} src={`${IMG}/${src}`} alt={t} width={w} height={h} sizes="(max-width: 760px) 92vw, 33vw" /><figcaption><b lang="en">{n}</b><span>{t}</span></figcaption></figure>)}</div>
      </section>

      <section className="sd-sec sd-last"><Head en="Design Decisions" ko="나란히 놓고 비교하고, 직접 써 보며 정한 일곱 가지예요." /></section>
      {decisions.map((d, i) => (
        <section key={d.h} className="dt-dec">
          <div className="dt-text">
            <div className="sd-dec"><i>0{i + 1}</i><h2>{d.h}</h2></div>
            <dl>{d.rows.map(([k, v]) => <div key={k} className={k === "결정" ? "is-key" : undefined}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          {d.points && (
            <div className="wl-trust wc-home">
              <Image quality={90} src={`${IMG}/${d.shots[0].src}`} alt={d.shots[0].alt} width={d.shots[0].w} height={d.shots[0].h} sizes="(max-width: 760px) 70vw, 380px" />
              <ol>{d.points.map(([h, t], n) => <li key={h}><i>{"①②③"[n]}</i><div><strong>{h}</strong><p>{t}</p></div></li>)}</ol>
            </div>
          )}
          {!d.points && d.shots.length > 0 && (
            <div className={`dt-shots is-${d.layout}`}>
              {d.shots.map((s) => (
                <figure key={s.k}><div><Image quality={90} src={`${IMG}/${s.src}`} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 760px) 92vw, 62vw" /></div><figcaption><b>{s.k}</b><p>{s.t}</p></figcaption></figure>
              ))}
            </div>
          )}
        </section>
      ))}

      <section className="sd-sec">
        <Head en="Final Screens" ko="사용자는 둘이에요. 스노우볼을 만든 주인과 장식을 다는 친구. 친구가 링크만 받고 바로 달 수 있도록 가입을 뺐어요." />
        <ol className="sd-rows">{flow.map(([en, ko, t], i) => <li key={en}><i>0{i + 1}</i><b lang="en">{en}</b><div><strong>{ko}</strong><p>{t}</p></div></li>)}</ol>
        <div className="sd-screens">{screens.map((s) => <Phone key={s.k} s={s} sizes="(max-width: 760px) 45vw, 220px" />)}</div>
      </section>

      <section className="sd-sec">
        <Head en="Before and After" ko="화면을 재고 고친 결과예요." />
        <dl className="sd-big">{numbers.map(([k, a, b]) => <div key={k}><dt>{k}</dt><dd><small className="is-from">{a} →</small>{b}</dd></div>)}</dl>
        <p className="sd-note"><b>팀 결과</b> 배포 뒤 만들어진 스노우볼 63개 중 41개(65%)가 장식을 받았어요. 11월 29일 밤 기준이고, 팀이 확인하려고 만든 스노우볼도 들어 있어요.</p>
      </section>

      <section className="sd-sec">
        <Head en="From Rules to Launch" ko="11월 25일부터 12월 1일까지, 디자인 규칙에서 배포까지 이어진 과정이에요." />
        <ol className="sd-rows is-steps">{steps.map(([d, h, t]) => <li key={d}><i>{d}</i><strong>{h}</strong><p>{t}</p></li>)}</ol>
      </section>

      <section className="dt-dec">
        <Head en="AI and Me" ko="AI가 만들고 검사한 것, 내가 결정하고 확인한 것을 나눴어요." />
        <table>
          <thead><tr><th>AI가 한 것</th><th>내가 결정하고 확인한 것</th></tr></thead>
          <tbody>{work.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="dt-dec">
        <Head en="What I Learned" />
        <ul>{learned.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
        <p className="dt-links">
          <a className="btn" href="https://snowglobe-rolling-paper.vercel.app" target="_blank" rel="noreferrer">스꾸 서비스 열기 <i aria-hidden="true">↗</i></a>
          <a className="btn" href="https://github.com/campteam3/Team-Project-2" target="_blank" rel="noreferrer">GitHub 레포 보기 <i aria-hidden="true">↗</i></a>
        </p>
      </section>
      <nav className="dt-foot" aria-label="케이스 이동"><Link href="/work" lang="en">← Work</Link></nav>
    </article>
    <ContactSection detail><FooterLoop {...nextProject("sku")} /></ContactSection>
    </>
  );
}
