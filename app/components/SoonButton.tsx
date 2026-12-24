"use client";

import { useRef } from "react";
import SoonPopup from "./SoonPopup";

/* 상세 페이지가 아직 없는 프로젝트(UBORA): 누르면 준비 중 팝업을 화면 가운데에 띄움 (12/24, 전에는 버튼 자리에 글자가 잠깐 보였음) */
export default function SoonButton({ name }: { name: string }) {
  const pop = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="case-more case-soon" aria-label={`${name} 프로젝트 보기`} aria-haspopup="dialog" onClick={() => pop.current?.showModal()}>View Project →</button>
      <SoonPopup name={name} ref={pop} />
    </>
  );
}
