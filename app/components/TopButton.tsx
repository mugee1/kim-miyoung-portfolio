"use client";

/* 푸터 오른쪽 끝 TOP ↑ (12/23 3번 양쪽 끝, 시안 /lab/contact/top/3). 부드럽게 올라가는 것은 html의 scroll-behavior를 따름(움직임 줄이기 설정이면 바로) */
export default function TopButton() {
  return (
    <button type="button" className="top-btn" aria-label="맨 위로 (Top)" onClick={() => window.scrollTo({ top: 0 })}>
      Top
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
    </button>
  );
}
