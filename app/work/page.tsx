import type { Metadata } from "next";
import WorkIndex from "./WorkIndex";
import FooterLoop from "../components/FooterLoop";
import { nextProject } from "../components/cases";
import ContactSection from "../components/ContactSection";

/* 12/22 Work 목록 페이지 (A안 3칸 그리드). 맨 아래는 본 페이지와 같은 Let's talk 푸터(ContactSection), 게이지가 차면 가장 최근 프로젝트로 (12/23) */
export const metadata: Metadata = {
  title: "Work",
  description: "SKOO · WEAR R U · UBORA — Product Designer 김미영의 프로젝트 3개",
};

export default function Work() {
  return (
    <>
      <WorkIndex />
      <ContactSection><FooterLoop {...nextProject()} /></ContactSection>
    </>
  );
}
