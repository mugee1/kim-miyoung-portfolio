import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ReelVideo from "../../components/ReelVideo";
import { WAU_NAME } from "../../components/cases";
import ScrollVars from "../../components/ScrollVars";
import ContactSection from "../../components/ContactSection";
import TextDrift from "../../components/TextDrift";
import ColorBand, { type Swatch } from "../../components/ColorBand";
import "../detail.css";
import "../case.css";
import "../color.css";
import { shape, WORD } from "./logoShapes";
import "./wau.css";

/* 웨어아유 상세: 스꾸(/work/sku)와 같은 틀 (12/22). 근거 = docs/케이스/02_웨어아유.md, 웨어아유 피그마 원본(인터뷰 · 1차 UT 기록 · 디자인 시스템 · 프로토타입). 12/23 B안: 디자인 결정을 앞으로, 메인 홈 결정 · 컴포넌트 추가 */
export const metadata: Metadata = {
  title: `${WAU_NAME} — 웨어아유 케이스`,
  description: "외출 전 코디 고민에, 나와 그 자리에 맞는 판단 기준을 더해 주는 AI 코디 진단 앱",
};

/* 맨 아래 버튼: 출시한 서비스가 없어 피그마 프로토타입으로 연결 (시작 화면 = 로그인). 프로토타입 페이지만 남긴 공개용 복제본이고, 원본 파일은 비공개로 둠 */
const PROTO = "https://www.figma.com/proto/xdfYDCTRsEG1TcFfOQNePU/WEAR-R-U?page-id=1%3A3260&node-id=1-4553&starting-point-node-id=1%3A4553&scaling=scale-down&hide-ui=1";
const IMG = "/img/wau/hi";
type Shot = { k: string; t?: string; src: string; w: number; h: number; alt: string };
const phone = (k: string, src: string, alt: string, t?: string): Shot => ({ k, t, src: `${src}.webp`, w: 1248, h: 2610, alt });

const facts = [["Period", "2026.03.20 – 04.27"], ["Team", "5명"], ["Role", "비주얼 컨셉 리드\u00a0· 디자인 시스템 리드"], ["Tools", "Figma · GPT"], ["My Part", "메인 홈\u00a0· 코디 진단 결과 화면"], ["AI", "리서치와 캐릭터 이미지에만 사용"], ["Output", "Figma 프로토타입"]];

const survey = [
  ["68", "%", "옷을 고를 때 가장 고민되는 순간은 “외출 전 입고 나갈 옷을 정할 때”예요"],
  ["52", "%", "가진 옷이 나에게 어울리는지 판단하기 어려워요 (복수 응답)"],
  ["30", "%", "상황에 맞는지 확신하기 어려워요 (복수 응답)"],
];

const brand = [
  ["Name", "웨어아유, Wear R U", "Wear(입다)와 Where(어디)의 소리가 같은 점을 살려, ‘어디 가는지’와 ‘뭘 입을지’를 한 이름에 담았어요."],
  ["Character", "고양이 ‘어니’", "‘어디 가니?’를 줄인 이름이에요. AI가 낯설지 않도록 친근한 동물로 정하고, GPT로 모습을 만들었어요. 옷걸이 모자를 씌워 옷을 다루는 서비스라는 것이 보이게 했어요."],
  ["Color", "믿고 따를 수 있는 파랑", "코디 병원이라는 컨셉에 맞춰, 진단 결과에 믿음을 주는 파란색을 메인으로 정했어요."],
];

const Mark = ({ t = 1 }: { t?: number }) => <path d={shape(t)} fillRule="evenodd" />;
const logo = [
  { k: "‘옷’ 글자", t: "서비스가 다루는 것을 가장 짧게 말해 주는 글자예요.", c: "is-dark", el: <svg viewBox="0 0 1000 1000" aria-hidden="true"><Mark t={0} /></svg> },
  { k: "로고 그리드", t: "머리는 원으로 두고, 팔과 다리는 뛰어가는 모습으로 바꿨어요.", c: "is-dark", el: (
    <svg viewBox="0 0 1000 1000" aria-hidden="true">
      <Mark />
      <g className="wl-lines"><path d="M60 0V1000M295 0V1000M490 0V1000M686 0V1000M940 0V1000M0 60H1000M0 435H1000M0 585H1000M0 940H1000M0 0L1000 1000M1000 0L0 1000" /><circle cx="490" cy="253" r="196" /><circle cx="490" cy="253" r="66" /><circle cx="500" cy="500" r="440" /><rect x="60" y="60" width="880" height="880" rx="200" /></g>
    </svg>
  ) },
  { k: "앱 아이콘", t: "흰 바탕에 서비스의 파란색으로 올렸어요.", c: "is-blue", el: <span><svg viewBox="0 0 1000 1000" aria-hidden="true"><Mark /></svg></span> },
];

const colors: Swatch[] = [
  { name: "Blue 900", hex: "#001A94", use: "가장 진한 파랑", note: "메인 색 10단계 중 가장 어두운 색이에요." },
  { name: "Blue 500", hex: "#3A5DFF", use: "메인 · 어울려요", note: "주 버튼과 선택한 칩, ‘어울려요’ 판정에 써요." },
  { name: "Blue 50", hex: "#F5F7FF", use: "선택한 면", note: "고른 칩과 어니의 팁처럼 옅게 구분할 면에 써요.", fg: "dark" },
  { name: "Green", hex: "#00A70B", use: "무난해요", note: "경고가 아니라 참고라는 뜻으로 써요.", fg: "dark" },
  { name: "Red", hex: "#FA5448", use: "보완필요", note: "틀렸다는 뜻이 아니라, 코디를 고쳐 보자는 제안이에요.", fg: "dark" },
  { name: "Gray 900", hex: "#232323", use: "기본 글자", note: "회색도 10단계로 나눠 글자와 선의 순서를 정했어요." },
];

const kit = [
  { k: "버튼", t: "기본, 눌렀을 때, 쓸 수 없을 때를 색으로 구분했어요.", src: "btn", w: 1029, h: 600 },
  { k: "판정 칩", t: "판정마다 색과 아이콘을 다르게 두었어요.", src: "chip", w: 280, h: 416 },
  { k: "하단 탭", t: "지금 있는 곳만 검은색으로 채웠어요.", src: "nav", w: 1125, h: 204 },
  { k: "항목별 진단", t: "칩, 이유 한 문장, 어니의 팁을 한 묶음으로 만들었어요.", src: "acc", w: 1125, h: 897 },
];

const home = [
  ["진단은 가장 크게", "처음 온 사람도 헤매지 않게, 진단을 맨 위에 가장 크게 두었어요."],
  ["내 상담 결과 먼저", "결과가 궁금해 다시 들어오도록, 마감과 참여 인원을 먼저 보여 줘요."],
  ["상담은 작게", "진단 없이도 물을 수 있게 열어 두되, 진단보다 눈에 덜 띄게 했어요."],
  ["다른 고민에 참여", "의견을 주는 사람이 있어야 상담이 돌아가서, 홈에서 바로 참여하게 했어요."],
];

const scale = [["Headline", "24 · 22 · 20"], ["Body", "18 · 16 · 14"], ["Caption", "13 · 12 · 11 · 10"]];

const screens: Shot[] = [
  phone("홈", "phone-home", "코디 진단 카드가 맨 위에 있는 홈 화면"),
  phone("체형 진단", "phone-onb", "골격과 실루엣을 고르는 온보딩 화면"),
  phone("준비 완료", "phone-start", "코디닥터 어니가 진단 준비를 마쳤다고 알려 주는 화면"),
  phone("약속 입력", "phone-input", "코디 사진과 약속을 입력하는 화면"),
  phone("진단 결과", "phone-result", "코디 진단 결과 화면"),
  phone("상담 결과", "phone-voted", "코디상담에 모인 의견이 그래프로 보이는 화면"),
];

const ut = [["5", "/ 5명", "AI 코디 진단 받기"], ["3", "/ 5명", "진단 결과로 코디상담 글 올리기"], ["5", "/ 5명", "코디상담 결과 확인하기"]];

const decisions: { h: string; rows: [string, string][]; layout: string; shots: Shot[] }[] = [
  {
    h: "진단이 광고로\n읽히지 않게",
    rows: [
      ["고민", "5명 중 3명이 진단 바로 아래의 상품 추천을 광고로 읽었어요."],
      ["결정", "판단 근거를 먼저 보여 주고, 상품 추천은 진단을 다 읽은 뒤에 두기"],
      ["버린 안", "추천 없애기. 진단 비용을 메울 수익도 사라져요."],
      ["이유", "추천 자체보다, 근거보다 먼저 나온 위치가 문제라고 봤어요."],
    ],
    layout: "pair",
    shots: [
      phone("1차 UT 때", "before-order", "진단 요약 바로 아래에 상품 추천이 있는 1차 테스트 화면", "요약 바로 아래에 상품 추천이 나와요."),
      phone("완성", "after-order", "항목별 상세 진단 네 가지가 이어지는 완성 화면", "네 가지 진단을 먼저 읽어요. 상품 추천은 그 아래에 있어요."),
    ],
  },
  {
    h: "AI에게 진단받고,\n사람에게 한 번 더",
    rows: [
      ["고민", "사람에게 묻는 기능을 AI 진단과 따로 두었는데, AI 진단만으로는 확신할 수 없다는 의견이 나왔어요."],
      ["결정", "진단 결과에서 코디상담으로 바로 이어지게 하기"],
      ["이유", "AI의 진단을 사람의 의견으로 교차 검증할 수 있어요. 진단 없이 상담만 받을 수도 있어요."],
    ],
    layout: "pair",
    shots: [
      phone("1차 UT 때", "before-end", "코디상담으로 가는 길이 없는 1차 테스트 진단 화면의 끝부분", "진단이 끝나도 사람에게 묻는 길이 없어요."),
      phone("완성", "after-end", "진단 아래에 의견을 묻는 배너가 있는 완성 화면", "진단 바로 아래에서 코디상담으로 이어져요."),
    ],
  },
  {
    h: "이름만 보고도\n하는 일을 알 수 있게",
    rows: [
      ["고민", "참여자는 ‘스타일톡’을 사진을 자랑하는 곳으로 알았어요."],
      ["결정", "‘스타일톡’을 ‘코디상담’으로 바꾸기"],
      ["이유", "코디를 물어보는 곳이라는 것이 바로 보여요."],
    ],
    layout: "pair is-top",
    shots: [
      phone("1차 UT 때", "before-talk", "화면 이름이 스타일톡인 1차 테스트 커뮤니티 화면", "화면 이름이 ‘스타일톡’이에요."),
      phone("완성", "after-talk", "화면 이름이 코디상담인 완성 화면", "화면 이름을 ‘코디상담’으로 바꿨어요."),
    ],
  },
  {
    h: "점수 대신\n코디닥터의 말로",
    rows: [
      ["고민", "점수로 보여 줄까, 말로 풀어 줄까?"],
      ["결정", "점수 대신, 판정과 이유를 코디닥터의 말로 전하기"],
      ["이유", "점수는 평가받는 느낌을 줘서, 조언처럼 들리게 하고 싶었어요."],
    ],
    layout: "pair is-card",
    shots: [
      { k: "진단 요약", t: "코디닥터 어니가 한 줄로 먼저 말해 줘요.", src: "part-summary.webp", w: 1125, h: 1260, alt: "코디닥터 어니의 진단 요약" },
      { k: "항목별 진단", t: "칩으로 고칠 곳을 찾고, 펼쳐서 이유를 읽어요.", src: "part-detail.webp", w: 1125, h: 1830, alt: "날씨, 상황, 피부톤, 체형을 판정 칩으로 보여 주는 항목별 진단" },
    ],
  },
  {
    h: "친근한 어니,\n믿음직한 코디닥터",
    rows: [
      ["고민", "AI 진단은 낯설고, 귀엽기만 하면 가벼워 보여요."],
      ["결정", "평소에는 고양이 ‘어니’, 진단할 때는 안경과 가운을 입은 ‘코디닥터 어니’"],
      ["이유", "거부감은 줄이고, 진단할 때는 믿음을 주고 싶었어요."],
    ],
    layout: "pair is-doll",
    shots: [
      { k: "어니", t: "홈에서 먼저 만나요.", src: "eoni.webp", w: 1020, h: 1020, alt: "옷걸이 모자를 쓴 고양이 어니" },
      { k: "코디닥터 어니", t: "진단을 시작하면 안경과 가운을 입어요.", src: "doctor.webp", w: 1038, h: 1020, alt: "안경과 가운을 입은 코디닥터 어니" },
    ],
  },
];

const learned = [
  ["믿음은 색과 캐릭터보다 근거에서 나와요.", "그래서 판단한 이유를 문장으로 보여 줬어요."],
  ["고친 화면도 다시 확인해야 해요.", "2차 테스트를 하지 못해, 정말 나아졌는지는 아직 몰라요."],
  ["무엇을 잴지 먼저 정해야 해요.", "진단 전후의 자신감을 물었다면 비교할 수 있었을 거예요."],
];

const Head = ({ en, ko }: { en: string; ko?: string }) => <header className="sd-head"><h2 lang="en">{en}</h2>{ko && <p>{ko}</p>}</header>;
const Phone = ({ s, sizes }: { s: Shot; sizes: string }) => <figure><Image quality={90} src={`${IMG}/${s.src}`} alt={s.alt} width={s.w} height={s.h} sizes={sizes} /><figcaption>{s.k}</figcaption></figure>;

export default function WauCase() {
  return (
    <>
    <article className="dt sd wd">
      <ScrollVars />
      <TextDrift />
      <section className="dt-hero" data-p>
        <div className="dt-hero-pin">
          <div className="dt-hero-card">
            <ReelVideo name="wau_basalt" tallMedia="(max-aspect-ratio: 1/1)" />
          </div>
        </div>
      </section>

      <section className="dt-intro">
        <div>
          <h1><span lang="en">{WAU_NAME}</span> : <span className="dt-ko">웨어아유</span></h1>
          <p className="wd-lead">오늘 입은 옷, 이 자리에 어울릴까요?</p>
          <p>코디 사진과 약속을 알려 주면, 잘 어울리는지와 그 이유를 말해 주는 AI 코디 진단 앱이에요. 확신이 서지 않으면 사람들에게도 물어볼 수 있어요.</p>
        </div>
        <Image quality={90} src={`${IMG}/phone-home.webp`} alt="웨어아유 홈 화면" width={1248} height={2610} sizes="(max-width: 760px) 76vw, 420px" />
        <dl className="dt-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>

      <section className="sd-state">
        <p>입을 옷이 없는 게 아니라<br />맞는지 판단할 기준이 없었어요</p>
      </section>

      <section className="sd-sec">
        <Head en="Problem" ko="팀이 81명에게 설문하고 9명을 인터뷰했어요. 정해진 옷차림이 없는 자리일수록 결정이 늦어졌어요." />
        <dl className="sd-big">{survey.map(([n, u, t]) => <div key={t}><dt>{t}</dt><dd>{n}<small>{u}</small></dd></div>)}</dl>
      </section>

      <section className="sd-sec">
        <Head en="Brand Concept" ko="어떻게 입을지 고민하는 사람을 진단하고 처방하는 ‘코디 병원’이에요." />
        <ol className="sd-rows">{brand.map(([en, ko, t], i) => <li key={en}><i>0{i + 1}</i><b lang="en">{en}</b><div><strong>{ko}</strong><p>{t}</p></div></li>)}</ol>
      </section>

      <section className="sd-sec">
        <Head en="Logo" ko="‘옷’ 글자를 약속 장소로 나가는 사람 모양으로 바꿨어요. 심볼은 제가 직접 만들었어요." />
        <div className="wl-panels">{logo.map((l) => <figure key={l.k}><div className={l.c}>{l.el}</div><figcaption><b>{l.k}</b><p>{l.t}</p></figcaption></figure>)}</div>
        <div className="wl-wide"><svg viewBox={WORD.box} role="img" aria-label="웨어아유 한글 로고"><path d={WORD.d} /></svg></div>
        <p className="wl-cap">한글 로고의 ‘어’와 ‘아’도 뛰어가는 모습처럼 기울였어요.</p>
      </section>

      <section className="sd-sec">
        <Head en="Design System" ko="다섯 명이 그려도 화면이 달라지지 않도록 규칙부터 정했어요." />
        <h3 lang="en">Typeface</h3>
        <div className="sd-type">
          <p className="sd-aa" aria-hidden="true">가나다</p>
          <div><strong>Pretendard</strong>{scale.map(([k, v]) => <p key={k}><span lang="en">{k}</span> {v}</p>)}<p>글자 크기를 세 묶음으로 나눠, 제목 · 본문 · 보조 설명의 순서가 어느 화면에서나 같아요.</p></div>
        </div>
        <h3 lang="en">Color</h3>
        <p className="sd-lead">파랑과 회색을 10단계씩 만들고, 진단 결과에는 판정 색 세 가지를 썼어요. 색을 눌러 보세요.</p>
        <ColorBand items={colors} main={1} />
        <h3 lang="en" className="wc-gap">Component</h3>
        <div className="wc-kit">{kit.map((c) => <figure key={c.k}><div className={`is-${c.src}`}><Image quality={90} src={`${IMG}/kit/${c.src}.webp`} alt={`${c.k} 컴포넌트`} width={c.w} height={c.h} sizes="(max-width: 760px) 80vw, 420px" /></div><figcaption><b>{c.k}</b><p>{c.t}</p></figcaption></figure>)}</div>
      </section>

      <section className="sd-sec">
        <Head en="Usability Test" ko="5명 모두 진단을 마쳤지만, 2명은 코디상담 글을 올리지 못했어요." />
        <dl className="sd-big">{ut.map(([n, u, t]) => <div key={t}><dt>{t}</dt><dd>{n}<small>{u}</small></dd></div>)}</dl>
      </section>

      <section className="sd-sec sd-last"><Head en="Design Decisions" /></section>
      <section className="dt-dec">
        <div className="dt-text">
          <div className="sd-dec"><i>01</i><h2>{"처음 온 사람은 진단부터,\n다시 온 사람은 내 상담부터"}</h2></div>
          <dl>
            <div><dt>고민</dt><dd>처음 온 사람과 다시 온 사람이 먼저 봐야 할 것이 달랐어요.</dd></div>
            <div className="is-key"><dt>결정</dt><dd>핵심인 진단을 가장 크게, 그다음에 내 상담을 두기</dd></div>
            <div><dt>이유</dt><dd>무엇을 하는 앱인지 바로 보이고, 내 상담 결과도 금방 찾을 수 있어요.</dd></div>
          </dl>
        </div>
        <div className="wl-trust wc-home">
          <Image quality={90} src={`${IMG}/phone-home.webp`} alt="진단 카드가 가장 크고, 그 아래에 내 상담과 다른 사람의 고민글이 이어지는 홈 화면" width={1248} height={2610} sizes="(max-width: 760px) 70vw, 400px" />
          <ol>{home.map(([h, t], i) => <li key={h}><i>{"①②③④"[i]}</i><div><strong>{h}</strong><p>{t}</p></div></li>)}</ol>
        </div>
      </section>
      {decisions.map((d, i) => (
        <section key={d.h} className="dt-dec">
          <div className="dt-text">
            <div className="sd-dec"><i>0{i + 2}</i><h2>{d.h}</h2></div>
            <dl>{d.rows.map(([k, v]) => <div key={k} className={k === "결정" ? "is-key" : undefined}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          <div className={`dt-shots is-${d.layout}`}>
            {d.shots.map((s) => (
              <figure key={s.k}><div><Image quality={90} src={`${IMG}/${s.src}`} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 760px) 92vw, 46vw" /></div><figcaption><b>{s.k}</b><p>{s.t}</p></figcaption></figure>
            ))}
          </div>
        </section>
      ))}

      <section className="sd-scene wd-blue">
        <Head en="Final Screens" ko="체형을 한 번 알려 주면, 다음부터는 사진과 약속만으로 진단받아요." />
        <div className="sd-screens wc-screens">{screens.map((s) => <Phone key={s.k} s={s} sizes="(max-width: 760px) 45vw, 220px" />)}</div>
      </section>

      <section className="dt-dec">
        <Head en="What I Learned" />
        <ul>{learned.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
        <p className="dt-links">
          <a className="btn" href={PROTO} target="_blank" rel="noreferrer">피그마 프로토타입 보기 <i aria-hidden="true">↗</i></a>
        </p>
      </section>
      <nav className="dt-foot" aria-label="케이스 이동"><Link href="/work" lang="en">← Work</Link></nav>

    </article>
    <ContactSection detail />
    </>
  );
}
