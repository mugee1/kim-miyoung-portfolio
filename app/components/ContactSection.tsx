import type { ReactNode } from "react";
import CopyMail from "./CopyMail";
import TopButton from "./TopButton";

/*
  페이지 맨 아래 연락 부분 (12/23 A-1안, 시안 /lab/contact/a1). 다섯 페이지가 같이 씀. 상단 바 Contact가 여기로 내려옴.
  children: Let's talk 아래 ∞ 게이지(FooterLoop). 상세 페이지는 낮은 높이(detail)
*/
const MAIL = "rlaaldud7361@gmail.com";

export default function ContactSection({ detail = false, children }: { detail?: boolean; children?: ReactNode }) {
  return (
    <section id="contact" className={`contact contact--loop${detail ? " contact--detail" : ""}`} aria-labelledby="contact-title">
      <div className="wrap contact-in">
        <h2 id="contact-title" className="contact-title">Let&apos;s talk.</h2>
        <CopyMail mail={MAIL} />
        {children}
      </div>
      <div className="wrap contact-bar">
        <div className="contact-sns">
          <a href="https://www.instagram.com/ddutta.saidso/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.threads.com/@ddutta.saidso" target="_blank" rel="noopener noreferrer">Threads</a>
        </div>
        <TopButton />
      </div>
    </section>
  );
}
