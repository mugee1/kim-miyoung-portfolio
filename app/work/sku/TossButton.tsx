"use client";

import Image from "next/image";
import { useRef } from "react";

const TOSS = "https://minion.toss.im/TODm4H2C";

/* 앱인토스 버튼 (12/24 A안): 휴대폰은 토스 앱으로 바로, 컴퓨터는 토스 앱이 없어 화면 가운데에 QR을 띄움 */
export default function TossButton() {
  const pop = useRef<HTMLDialogElement>(null);
  return (
    <>
      <a className="btn" href={TOSS} target="_blank" rel="noreferrer" onClick={(e) => {
        if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        e.preventDefault();
        pop.current?.showModal();
      }}>앱인토스에서 열기 <i aria-hidden="true">↗</i></a>
      <dialog ref={pop} className="soon-pop" aria-labelledby="toss-pop-title" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="soon-pop-in">
          <Image className="toss-qr" src="/img/sku/toss-qr.svg" alt="앱인토스에서 스꾸를 여는 QR 코드" width={220} height={220} unoptimized />
          <p className="soon-pop-title" id="toss-pop-title">휴대폰 카메라로 찍어 보세요</p>
          <button type="button" className="soon-pop-close" onClick={() => pop.current?.close()}>닫기</button>
        </div>
      </dialog>
    </>
  );
}
