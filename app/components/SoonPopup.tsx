import { useId, type RefObject } from "react";

/* 12/23 아직 없는 페이지의 준비 중 팝업. 상단 바 Contact와 Work 끝 게이지(FooterLoop의 soon)가 같이 씀. 닫기 버튼 · Esc · 팝업 바깥을 누르면 닫힘 */
export default function SoonPopup({ name, ref }: { name: string; ref: RefObject<HTMLDialogElement | null> }) {
  const id = useId();
  return (
    <dialog className="soon-pop" ref={ref} aria-labelledby={id} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="soon-pop-in">
        <p className="soon-pop-name">{name}</p>
        <h2 id={id} className="soon-pop-title">준비 중이에요</h2>
        <button type="button" className="soon-pop-close" onClick={() => ref.current?.close()}>닫기</button>
      </div>
    </dialog>
  );
}
