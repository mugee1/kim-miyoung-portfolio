"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import SoonPopup from "./SoonPopup";

/*
  상단 바 (회의록_컨셉.md 5회차, 2026-12-21)
  - 가운데 떠 있는 알약 모양. 드롭다운 없이 메뉴를 모두 바에 보임
  - 왼쪽 이름 · 가운데 About / Contact · 오른쪽 파란 Work 버튼
  - 지금 보고 있는 화면의 메뉴 앞에 파란 점이 켜짐 (파란 점 = 사이트의 상징)
  - Contact 페이지는 아직 없어서 누르면 준비 중 팝업 (12/23)
  - 첫 화면을 벗어나면 바가 조금 더 짙어짐
*/
export default function Nav() {
  const pathname = usePathname();
  const soon = useRef<HTMLDialogElement>(null);
  const [section, setActive] = useState<string>("");
  const active = pathname === "/about" ? "about" : section;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > innerHeight * 0.6);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });

    const ids = ["about", "work", "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    els.forEach((el) => io.observe(el));
    // 첫 화면(어느 섹션에도 안 걸릴 때)에서는 점을 끔
    const onTop = () => { if (scrollY < innerHeight * 0.5) setActive(""); };
    addEventListener("scroll", onTop, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("scroll", onTop);
      io.disconnect();
    };
  }, [pathname]);

  return (
    <>
    <header className={`bar${scrolled ? " is-scrolled" : ""}`}>
      <div className="bar-pill">
        <Link href="/" className="bar-me">Kim Miyoung</Link>
        <nav aria-label="주요 메뉴" className="bar-links">
          <Link href="/#about" className={active === "about" ? "is-on" : undefined} aria-current={active === "about" ? "true" : undefined}>
            About
          </Link>
          <button type="button" className={active === "contact" ? "is-on" : undefined} aria-haspopup="dialog" onClick={() => soon.current?.showModal()}>
            Contact
          </button>
          <Link href="/work" className={`bar-cta${active === "work" || pathname.startsWith("/work") ? " is-on" : ""}`} aria-current={pathname === "/work" ? "page" : active === "work" ? "true" : undefined}>
            Work
          </Link>
        </nav>
      </div>
    </header>
    <SoonPopup name="Contact" ref={soon} />
    </>
  );
}
