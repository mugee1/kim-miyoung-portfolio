"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { SKU_NAME, WAU_NAME, BANDO_NAME } from "../components/cases";
import SoonPopup from "../components/SoonPopup";

/*
  12/22 Work 목록 (A안 3칸 그리드, 레퍼런스 okgocorp.com/works)
  - 큰 제목 Work (03) + 오른쪽 Grid / List 전환 (프로젝트 3개라 Filter는 뺌)
  - 그리드: 세로 카드 3장이 한 줄. PC는 마우스를 올리면 영상 재생, 휴대폰은 화면에 보이면 재생
  - 리스트: PROJECTS | ROLE | FIELD | YEAR 표, 줄에 올리면(휴대폰은 처음부터) 그 자리에 그림이 펼쳐짐
  - UBORA 연도 · 역할: 12/22 미영 님 확인 (2025년 초, 메인 UI 시안 · 서브페이지 디자인 리드)
*/
type Item = {
  id: string; name: string; ko: string; href?: string;
  role: string; field: string; year: string; one: string;
  poster: string; video?: string; crop?: "top";
};

const ITEMS: Item[] = [
  { id: "sku", name: SKU_NAME, ko: "스꾸", href: "/work/sku", role: "디자인 시스템 · UI · 구현", field: "웹 서비스 · 팀 3명", year: "2026",
    one: "생일·연말 메시지를 3D 스노우볼 속 장식으로 모아 주는 웹 서비스", poster: "/video/sku_reel_tall.jpg", video: "/video/sku_reel_tall.mp4", crop: "top" },
  { id: "wau", name: WAU_NAME, ko: "웨어아유", href: "/work/wau", role: "비주얼 컨셉 · 디자인 시스템 리드", field: "AI 코디 앱 · 팀 5명", year: "2026",
    one: "외출 전 코디 고민에 판단 기준을 더해 주는 AI 코디 진단 앱", poster: "/video/wau_basalt_tall.jpg", video: "/video/wau_basalt_tall.mp4" },
  { id: "ubora", name: BANDO_NAME, ko: "반월당역 반도유보라", role: "메인 UI 시안 · 서브페이지 디자인 리드", field: "분양 홈페이지 · 실무", year: "2025",
    one: "반월당역 반도유보라 아파트 분양 홈페이지 (디지털스튜디오일오삼)", poster: "/img/bando/ubora-tall.webp" },
];

/* 상세 페이지가 아직 없는 프로젝트(UBORA): 누르거나 Enter · Space로 준비 중 팝업을 띄움 (12/24) */
const soonProps = (it: Item, onSoon: () => void) => ({
  role: "button", tabIndex: 0, "aria-haspopup": "dialog" as const, "aria-label": `${it.ko} 프로젝트 보기`, style: { cursor: "pointer" }, onClick: onSoon,
  onKeyDown: (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSoon(); } },
});

function Card({ it, onSoon }: { it: Item; onSoon: () => void }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = matchMedia("(hover: none)").matches;
    if (reduce || !touch) return;
    // 휴대폰: 화면에 보이면 재생
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const on = () => { if (!matchMedia("(prefers-reduced-motion: reduce)").matches) v.current?.play().catch(() => {}); };
  const off = () => { const el = v.current; if (el) { el.pause(); } };

  const body = (
    <>
      <div className={`wk-media${it.crop ? " wk-media--crop-top" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={it.poster} alt="" loading="lazy" />
        {it.video && <video ref={v} src={it.video} muted loop playsInline preload="none" poster={it.poster} aria-hidden="true" />}
        <p className="wk-one">{it.one}</p>
      </div>
      <p className="wk-cap"><span className="wk-name">{it.name}</span><span className="wk-year">{it.year}</span></p>
      <p className="wk-role">{it.role}</p>
    </>
  );
  return it.href
    ? <Link href={it.href} className="wk-card" onMouseEnter={on} onMouseLeave={off} onFocus={on} onBlur={off} aria-label={`${it.ko} 케이스 보기`}>{body}</Link>
    : <div className="wk-card" onMouseEnter={on} onMouseLeave={off} {...soonProps(it, onSoon)}>{body}</div>;
}

export default function WorkIndex() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const pop = useRef<HTMLDialogElement>(null);
  const onSoon = () => pop.current?.showModal();
  return (
    <section className="wk wrap" aria-labelledby="wk-title">
      <header className="wk-head">
        <h1 id="wk-title" className="wk-title">Work <span className="wk-count">(03)</span></h1>
        <div className="wk-view" role="group" aria-label="보기 방식">
          <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Grid</button>
          <span aria-hidden="true">/</span>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
        </div>
      </header>

      {view === "grid" ? (
        <div className="wk-grid">
          {ITEMS.map((it) => <Card key={it.id} it={it} onSoon={onSoon} />)}
        </div>
      ) : (
        <div className="wk-list" aria-label="프로젝트 목록">
          <div className="wk-row wk-th">
            <span>Projects</span><span>Role</span><span>Field</span><span>Year</span>
          </div>
          {ITEMS.map((it) => {
            const row = (
              <>
                <span className="wk-row-in">
                  <span className="wk-l-name">{it.name} <em>{it.ko}</em></span>
                  <span>{it.role}</span>
                  <span>{it.field}</span>
                  <span>{it.year}</span>
                </span>
                <span className="wk-peek" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={it.poster.replace("_tall.jpg", "_wide.jpg").replace("ubora-tall", "ubora-wide")} alt="" loading="lazy" />
                  <span className="wk-peek-cap">{it.one}<b>View Project →</b></span>
                </span>
              </>
            );
            return it.href
              ? <Link key={it.id} href={it.href} className="wk-row">{row}</Link>
              : <div key={it.id} className="wk-row" {...soonProps(it, onSoon)}>{row}</div>;
          })}
        </div>
      )}
      <SoonPopup name={BANDO_NAME} ref={pop} />
    </section>
  );
}
