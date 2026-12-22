"use client";

import { useEffect, useState } from "react";

/* 상세 페이지가 아직 없는 프로젝트(UBORA): 누르면 "준비 중이에요"가 잠깐 보였다가 돌아옴 (12/22) */
export default function SoonButton({ name }: { name: string }) {
  const [hit, setHit] = useState(0);
  useEffect(() => {
    if (!hit) return;
    const id = setTimeout(() => setHit(0), 2500);
    return () => clearTimeout(id);
  }, [hit]);
  return (
    <>
      <button type="button" className="case-more case-soon" data-on={hit ? "" : undefined} aria-label={`${name} 프로젝트 보기`} onClick={() => setHit((n) => n + 1)}>
        {hit ? "준비 중이에요" : "View Project →"}
      </button>
      <span className="case-soon-say" role="status">{hit ? `${name} 상세 페이지는 준비 중이에요` : ""}</span>
    </>
  );
}
