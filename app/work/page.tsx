import type { Metadata } from "next";
import WorkIndex from "./WorkIndex";
import FooterLoop from "../components/FooterLoop";

/* 12/22 Work 목록 페이지 (A안 3칸 그리드). 맨 아래는 본 페이지와 같은 Let's talk 푸터, 다음은 Contact(아직 없음)라 게이지가 차면 "준비 중이에요" (12/23) */
export const metadata: Metadata = {
  title: "Work",
  description: "SKOO · WEAR R U · UBORA — Product Designer 김미영의 프로젝트 3개",
};

export default function Work() {
  return (
    <>
      <WorkIndex />
      <section id="contact" className="contact contact--loop" aria-labelledby="contact-title">
        <div className="wrap contact-in">
          <h2 id="contact-title" className="contact-title">Let&apos;s talk.</h2>
          <FooterLoop name="Contact" soon />
        </div>
        <div className="wrap contact-bar">
          <div className="contact-sns">
            <a href="https://www.instagram.com/ddutta.saidso/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.threads.com/@ddutta.saidso" target="_blank" rel="noopener noreferrer">Threads</a>
          </div>
          <a className="mail" href="mailto:rlaaldud7361@gmail.com">rlaaldud7361@gmail.com</a>
          <div aria-hidden="true" />
        </div>
      </section>
    </>
  );
}
