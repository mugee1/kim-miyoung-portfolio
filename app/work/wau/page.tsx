import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ReelVideo from "../../components/ReelVideo";
import { WAU_NAME } from "../../components/cases";
import ScrollVars from "../../components/ScrollVars";
import TextDrift from "../../components/TextDrift";
import ColorBand, { type Swatch } from "../../components/ColorBand";
import "../detail.css";
import "../case.css";
import "../color.css";
import { shape, WORD } from "./logoShapes";
import "./wau.css";

/* 웨어아유 상세: 스꾸(/work/sku)와 같은 틀 (12/22). 근거 = docs/케이스/02_웨어아유.md, 웨어아유 피그마 원본(인터뷰 · 1차 UT 기록 · 디자인 시스템 · 프로토타입) */
export const metadata: Metadata = {
  title: `${WAU_NAME} — 웨어아유 케이스`,
  description: "외출 전 코디 고민에, 나와 그 자리에 맞는 판단 기준을 더해 주는 AI 코디 진단 앱",
};

const IMG = "/img/wau/hi";
type Shot = { k: string; t?: string; src: string; w: number; h: number; alt: string };
const phone = (k: string, src: string, alt: string, t?: string): Shot => ({ k, t, src: `${src}.webp`, w: 1248, h: 2610, alt });

const facts = [["Period", "2026.03.20 – 04.27"], ["Team", "5명"], ["Role", "비주얼 컨셉 리드\u00a0· 디자인 시스템 리드"], ["Tools", "Figma · GPT"], ["AI", "리서치와 캐릭터 이미지에만 사용"], ["Output", "Figma 프로토타입"]];

const survey = [
  ["68", "%", "옷을 고를 때 가장 고민되는 순간은 “외출 전 입고 나갈 옷을 정할 때”예요"],
  ["52", "%", "가진 옷이 나에게 어울리는지 판단하기 어려워요 (복수 응답)"],
  ["30", "%", "상황에 맞는지 확신하기 어려워요 (복수 응답)"],
];

const found = [
  ["기준이 없는 자리에서 고민이 커져요", "결혼식은 정장이라 고민이 없는데, 처음 보는 사람을 만나는 자리는 어렵다고 했어요."],
  ["입어 보다 안 되면 새 옷을 찾아요", "머릿속으로 정해도 입어 보면 달라서, 여러 번 갈아입거나 원래 입던 조합으로 나갔어요."],
  ["주변의 확인을 받고 결정해요", "가족이 괜찮다고 하면 그 말을 믿고 입었어요."],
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

const trust = [
  ["무엇을 보고 판단했는지 먼저", "입력한 약속과 상대, 날씨를 결과 맨 위에 보여 줘요."],
  ["항목마다 이유 한 문장", "날씨 · 상황 · 피부톤 · 체형으로 나눠, 왜 그렇게 판단했는지 말로 풀었어요."],
  ["안경과 가운을 입은 코디닥터", "평소의 어니와 진단하는 어니를 구분해, 진단하는 순간임을 알려 줘요."],
  ["상품 추천은 진단을 다 읽은 뒤에", "5명 중 3명이 진단을 광고로 읽어서, 추천을 하나로 줄이고 순서를 바꿨어요."],
  ["사람들의 의견으로 한 번 더", "AI의 답만으로 확신이 서지 않으면 투표로 물어볼 수 있어요."],
];

const colors: Swatch[] = [
  { name: "Blue 900", hex: "#001A94", use: "가장 진한 파랑", note: "메인 색 10단계 중 가장 어두운 색이에요." },
  { name: "Blue 500", hex: "#3A5DFF", use: "메인 · 어울려요", note: "주 버튼과 선택한 칩, ‘어울려요’ 판정에 써요." },
  { name: "Blue 50", hex: "#F5F7FF", use: "선택한 면", note: "고른 칩과 어니의 팁처럼 옅게 구분할 면에 써요.", fg: "dark" },
  { name: "Green", hex: "#00A70B", use: "무난해요", note: "경고가 아니라 참고라는 뜻으로 써요.", fg: "dark" },
  { name: "Red", hex: "#FA5448", use: "보완필요", note: "틀렸다는 뜻이 아니라, 코디를 고쳐 보자는 제안이에요.", fg: "dark" },
  { name: "Gray 900", hex: "#232323", use: "기본 글자", note: "회색도 10단계로 나눠 글자와 선의 순서를 정했어요." },
];

const scale = [["Headline", "24 · 22 · 20"], ["Body", "18 · 16 · 14"], ["Caption", "13 · 12 · 11 · 10"]];

const flow = [
  ["Profile", "나를 알려 주기", "키와 체형, 피부톤을 입력해요. 사진을 올려 진단받거나 직접 고를 수 있어요."],
  ["Ask", "약속 알려 주기", "코디 사진을 올리고 날짜, 약속의 종류, 상대와 얼마나 가까운지 골라요."],
  ["Diagnose", "진단 받기", "코디닥터 어니가 날씨 · 상황 · 피부톤 · 체형 네 가지로 나눠 이유와 함께 알려 줘요."],
  ["Vote", "사람에게 묻기", "그래도 확신이 서지 않으면 다른 사람들에게 투표로 물어봐요."],
];

const screens: Shot[] = [
  phone("홈", "phone-home", "코디 진단 카드가 맨 위에 있는 홈 화면"),
  phone("체형 진단", "phone-onb", "골격과 실루엣을 고르는 온보딩 화면"),
  phone("준비 완료", "phone-start", "코디닥터 어니가 진단 준비를 마쳤다고 알려 주는 화면"),
  phone("약속 입력", "phone-input", "코디 사진과 약속을 입력하는 화면"),
  phone("진단 결과", "phone-result", "코디 진단 결과 화면"),
  phone("투표 결과", "phone-voted", "사람들의 투표 결과가 그래프로 보이는 화면"),
];

const ut = [["5", "/ 5명", "AI 코디 진단 받기"], ["3", "/ 5명", "진단 결과로 투표 글 올리기"], ["5", "/ 5명", "투표 결과 확인하기"]];

const decisions: { h: string; rows: [string, string][]; layout: string; shots: Shot[] }[] = [
  {
    h: "진단이 광고로\n읽히지 않게",
    rows: [
      ["고민", "진단 요약 바로 아래에 상품 추천이 있었어요. 5명 중 3명이 진단을 광고로 읽었고, “결국 상술이구나”라는 말도 나왔어요."],
      ["결정", "판단 근거를 먼저 보여 주고, 상품 추천은 진단을 다 읽은 뒤에 두기"],
      ["이유", "상품 추천은 진단 비용을 메우는 수익이라 뺄 수 없었어요. 그래서 두 곳에 있던 추천을 하나로 줄이고 순서를 바꿨어요."],
    ],
    layout: "pair",
    shots: [
      phone("1차 UT 때", "before-order", "진단 요약 바로 아래에 상품 추천이 있는 1차 테스트 화면", "요약 바로 아래에 상품 추천이 나와요."),
      phone("완성", "after-order", "항목별 상세 진단 네 가지가 이어지는 완성 화면", "네 가지 진단을 먼저 읽어요. 상품 추천은 그 아래에 있어요."),
    ],
  },
  {
    h: "사람에게 묻는 길은\n진단 바로 뒤에",
    rows: [
      ["고민", "진단 결과에서 바로 물어볼 수 있을 줄 알고 찾다가, 길이 없어 여러 화면을 헤맸어요. 5명 중 2명은 투표 글을 올리지 못했어요."],
      ["결정", "진단이 끝나는 자리에 “다른 사람의 의견도 들어볼까요?” 배너 두기"],
      ["이유", "묻기 싫거나 비방이 걱정되는 사람에게 늘 떠 있는 버튼은 부담이 될 수 있어요. 확신이 서지 않을 때만 고르게 했어요."],
    ],
    layout: "pair",
    shots: [
      phone("1차 UT 때", "before-end", "투표로 가는 길이 없는 1차 테스트 진단 화면의 끝부분", "진단이 끝나도 사람에게 묻는 길이 없어요."),
      phone("완성", "after-end", "진단 아래에 의견을 묻는 배너가 있는 완성 화면", "진단 바로 아래에서 투표로 이어져요."),
    ],
  },
  {
    h: "이름만 보고도\n하는 일을 알 수 있게",
    rows: [
      ["고민", "커뮤니티 이름이 ‘스타일톡’이었어요. 스타일을 묻는다는 뜻이었지만, 참여자는 사진을 자랑하는 곳으로 알았어요."],
      ["결정", "‘스타일톡’을 ‘코디상담’으로 바꾸기"],
      ["이유", "코디를 물어보는 곳이라는 것이 이름에서 바로 보여요."],
    ],
    layout: "pair is-top",
    shots: [
      phone("1차 UT 때", "before-talk", "화면 이름이 스타일톡인 1차 테스트 커뮤니티 화면", "화면 이름이 ‘스타일톡’이에요."),
      phone("완성", "after-talk", "화면 이름이 코디상담인 완성 화면", "‘코디상담’으로 바꾸고, 투표 중인 글을 글머리에 표시했어요."),
    ],
  },
  {
    h: "점수 대신\n코디닥터의 말로",
    rows: [
      ["고민", "코디가 얼마나 맞는지 점수로 보여 줄까, 말로 풀어 줄까?"],
      ["결정", "항목마다 판정 칩 하나와 이유 한 문장, 어니의 팁으로 보여 주기"],
      ["이유", "점수는 평가받는 느낌을 줘요. 칩만 봐도 어디를 고칠지 보이고, 이유가 궁금하면 펼쳐서 읽을 수 있어요."],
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
      ["고민", "AI에게 내 옷차림을 진단받는 일은 낯설 수 있어요. 귀엽기만 하면 진단이 가벼워 보여요."],
      ["결정", "평소에는 고양이 ‘어니’, 진단할 때는 안경과 가운을 입은 ‘코디닥터 어니’"],
      ["이유", "친근한 모습으로 거부감을 줄이고, 진단하는 순간에는 믿음을 주고 싶었어요."],
    ],
    layout: "pair is-doll",
    shots: [
      { k: "어니", t: "홈에서 먼저 만나요.", src: "eoni.webp", w: 1020, h: 1020, alt: "옷걸이 모자를 쓴 고양이 어니" },
      { k: "코디닥터 어니", t: "진단을 시작하면 안경과 가운을 입어요.", src: "doctor.webp", w: 1038, h: 1020, alt: "안경과 가운을 입은 코디닥터 어니" },
    ],
  },
];

const learned = [
  ["믿음은 색과 캐릭터보다 근거에서 나와요.", "그래서 입력한 약속과 날씨를 맨 위에 보여 주고, 판단한 이유를 문장으로 풀었어요."],
  ["고친 화면도 다시 확인해야 해요.", "2차 테스트를 하지 못해, 바꾼 화면이 정말 나아졌는지는 아직 몰라요. 다음에는 2차 테스트를 일정에 먼저 넣을 거예요."],
  ["무엇을 잴지 먼저 정해야 해요.", "진단 전후로 “이 옷을 입고 나갈 자신이 있나요?”를 물었다면, 확신이 커졌는지 비교할 수 있었을 거예요."],
];

const Head = ({ en, ko }: { en: string; ko?: string }) => <header className="sd-head"><h2 lang="en">{en}</h2>{ko && <p>{ko}</p>}</header>;
const Phone = ({ s, sizes }: { s: Shot; sizes: string }) => <figure><Image quality={90} src={`${IMG}/${s.src}`} alt={s.alt} width={s.w} height={s.h} sizes={sizes} /><figcaption>{s.k}</figcaption></figure>;

export default function WauCase() {
  return (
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
          <p>웨어아유는 오늘의 코디가 ‘나’와 약속 자리에 모두 잘 어울리는지 확인할 수 있는 AI 코디 진단 앱이에요.</p>
          <p>나의 코디 사진을 올리고 약속 유형을 선택하면, 코디닥터 어니가 날씨, 약속 상황, 나의 피부톤과 체형을 기준으로 올린 코디를 진단하고 잘 맞는지 아닌지를 이유와 함께 알려줘요. AI 진단뿐만 아니라, 어떤 자리에 가는지 알려 주고 사람들에게도 내 코디를 물어볼 수 있어요!</p>
          <p>AI의 분석과 사람들의 의견을 바탕으로, 오늘의 옷차림에 확신을 더해보세요.</p>
        </div>
        <Image quality={90} src={`${IMG}/phone-home.webp`} alt="웨어아유 홈 화면" width={1248} height={2610} sizes="(max-width: 760px) 76vw, 420px" />
        <dl className="dt-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>

      <section className="sd-state">
        <p>입을 옷이 없는 게 아니라<br />맞는지 판단할 기준이 없었어요</p>
      </section>

      <section className="sd-sec">
        <Head en="Background" ko="2026년 4월, 팀이 81명에게 설문하고 그중 9명을 인터뷰했어요. 사람들은 옷을 사는 일보다, 오늘 코디가 맞는지 판단하는 일을 더 어려워했어요." />
        <dl className="sd-big">{survey.map(([n, u, t]) => <div key={t}><dt>{t}</dt><dd>{n}<small>{u}</small></dd></div>)}</dl>
      </section>

      <section className="sd-sec">
        <Head en="What We Heard" ko="인터뷰에서 반복해서 나온 행동 세 가지예요. 이 행동마다 하나씩 답하는 기능을 만들었어요. AI 코디 진단, 보완 상품 추천, 사람들의 투표예요." />
        <ol className="sd-rows is-steps">{found.map(([h, t], i) => <li key={h}><i>0{i + 1}</i><strong>{h}</strong><p>{t}</p></li>)}</ol>
      </section>

      <section className="sd-scene wd-blue">
        <Head en="AI First, People When Unsure" ko="AI가 바로 진단하고, 확신이 서지 않을 때만 사람에게 물어요." />
        <div className="sd-themes">{[screens[0], screens[4], phone("코디상담", "phone-vote", "다른 사람의 코디에 투표하는 화면")].map((s) => <Phone key={s.k} s={s} sizes="(max-width: 760px) 30vw, 300px" />)}</div>
      </section>

      <section className="sd-sec">
        <Head en="Brand Concept" ko="어떻게 입어야 할지 모르는 사람을 진단하고 처방하는 코디 병원. 이름부터 색까지 이 컨셉 하나로 이었어요." />
        <ol className="sd-rows">{brand.map(([en, ko, t], i) => <li key={en}><i>0{i + 1}</i><b lang="en">{en}</b><div><strong>{ko}</strong><p>{t}</p></div></li>)}</ol>
      </section>

      <section className="sd-sec">
        <Head en="Logo" ko="‘옷’ 글자를 사람 모양으로 바꿔, 옷을 입고 약속 장소로 나가는 모습을 그렸어요. 비주얼 컨셉 리드로서 심볼을 직접 만들었어요." />
        <div className="wl-panels">{logo.map((l) => <figure key={l.k}><div className={l.c}>{l.el}</div><figcaption><b>{l.k}</b><p>{l.t}</p></figcaption></figure>)}</div>
        <div className="wl-wide"><svg viewBox={WORD.box} role="img" aria-label="웨어아유 한글 로고"><path d={WORD.d} /></svg></div>
        <p className="wl-cap">한글 로고에도 신나서 뛰어가는 느낌을 담았어요.</p>
      </section>

      <section className="sd-sec">
        <Head en="Design System" ko="다섯 명이 만드는 화면이 서로 달라지지 않도록, 화면을 그리기 전에 글자와 색, 컴포넌트 규칙부터 정했어요." />
        <h3 lang="en">Typeface</h3>
        <div className="sd-type">
          <p className="sd-aa" aria-hidden="true">가나다</p>
          <div><strong>Pretendard</strong>{scale.map(([k, v]) => <p key={k}><span lang="en">{k}</span> {v}</p>)}<p>글자 크기를 세 묶음으로 나눠, 제목 · 본문 · 보조 설명의 순서가 어느 화면에서나 같아요.</p></div>
        </div>
        <h3 lang="en">Color</h3>
        <p className="sd-lead">파랑과 회색을 10단계씩 만들고, 진단 결과에는 판정 색 세 가지를 썼어요. 색을 눌러 보세요.</p>
        <ColorBand items={colors} main={1} />
      </section>

      <section className="sd-sec">
        <Head en="User Flow" ko="나를 한 번 알려 주면, 그다음부터는 약속만 알려 주고 바로 진단받을 수 있어요." />
        <ol className="sd-rows">{flow.map(([en, ko, t], i) => <li key={en}><i>0{i + 1}</i><b lang="en">{en}</b><div><strong>{ko}</strong><p>{t}</p></div></li>)}</ol>
        <div className="sd-screens">{screens.map((s) => <Phone key={s.k} s={s} sizes="(max-width: 760px) 45vw, 220px" />)}</div>
      </section>

      <section className="sd-sec">
        <Head en="Usability Test" ko="와이어프레임으로 만든 프로토타입을 2 · 30대 5명이 직접 써 봤어요. 진단은 모두 해냈지만, 사람에게 묻는 길에서 막혔어요." />
        <dl className="sd-big">{ut.map(([n, u, t]) => <div key={t}><dt>{t}</dt><dd>{n}<small>{u}</small></dd></div>)}</dl>
      </section>

      <section className="sd-sec">
        <Head en="Building Trust in AI" ko="AI가 “어울려요”라고만 하면 믿기 어려워요. 결과를 믿고 따를 수 있도록 다섯 가지를 정했어요." />
        <div className="wl-trust">
          <Image quality={90} src={`${IMG}/phone-result.webp`} alt="약속 정보와 날씨가 맨 위에 보이는 코디 진단 결과 화면" width={1248} height={2610} sizes="(max-width: 760px) 70vw, 400px" />
          <ol>{trust.map(([h, d], i) => <li key={h}><i>0{i + 1}</i><div><strong>{h}</strong><p>{d}</p></div></li>)}</ol>
        </div>
        <p className="sd-note">2차 테스트를 하지 못해, 진단을 전보다 더 믿게 됐는지는 아직 확인하지 못했어요.</p>
      </section>

      <section className="sd-sec sd-last"><Head en="Design Decisions" ko="앞의 세 가지는 테스트에서 본 것을 고친 결정이고, 뒤의 두 가지는 진단을 믿게 하려고 정한 표현이에요." /></section>
      {decisions.map((d, i) => (
        <section key={d.h} className="dt-dec">
          <div className="dt-text">
            <div className="sd-dec"><i>0{i + 1}</i><h2>{d.h}</h2></div>
            <dl>{d.rows.map(([k, v]) => <div key={k} className={k === "결정" ? "is-key" : undefined}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          <div className={`dt-shots is-${d.layout}`}>
            {d.shots.map((s) => (
              <figure key={s.k}><div><Image quality={90} src={`${IMG}/${s.src}`} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 760px) 92vw, 46vw" /></div><figcaption><b>{s.k}</b><p>{s.t}</p></figcaption></figure>
            ))}
          </div>
        </section>
      ))}

      <section className="dt-dec">
        <Head en="What I Learned" />
        <ul>{learned.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
      </section>
      <nav className="dt-foot" aria-label="케이스 이동"><Link href="/work" lang="en">← Work</Link></nav>
    </article>
  );
}
