import type { Metadata } from "next";
import localFont from "next/font/local";
import { Unbounded } from "next/font/google";
import "./globals.css";
import Nav from "./components/Nav";
import Splash from "./components/Splash";

const pretendard = localFont({
  src: [
    { path: "./fonts/Pretendard-Regular.woff2", weight: "400" },
    { path: "./fonts/Pretendard-SemiBold.woff2", weight: "600" },
  ],
  variable: "--font-sans",
  display: "swap",
});
const display = Unbounded({ subsets: ["latin"], weight: ["200", "300", "400"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://kim-miyoung-portfolio.vercel.app"),
  title: { default: "김미영 포트폴리오 | Product Designer", template: "%s — Kim Miyoung" },
  description: "사용하기 쉽고 구현하기 좋은 화면을 위해 상대의 자리에서 한 번 더 보는 Product Designer 김미영입니다. AI 코디 진단 앱 웨어아유, 스노우볼 롤링페이퍼 스꾸의 디자인 과정을 담았습니다.",
  openGraph: { title: "김미영 포트폴리오 | Product Designer", description: "사용하기 쉽고 구현하기 좋은 화면을 위해 상대의 자리에서 한 번 더 보는 Product Designer 김미영입니다. AI 코디 진단 앱 웨어아유, 스노우볼 롤링페이퍼 스꾸의 디자인 과정을 담았습니다.", type: "website", locale: "ko_KR" },
  twitter: { card: "summary_large_image" },
  verification: { google: "maEluMjN1wzN3RZwTL0IOLA3rcZM3fIOT7nJJRn3X5U", other: { "naver-site-verification": "21b26516b92d60707524c46506dcedb31d097737" } }, // 구글 서치 콘솔 · 네이버 서치어드바이저 소유 확인용
  other: { "pofol-verify": "pofol-verify-515a1cbb412d1190" }, // 포폴(pofol.works) 소유 확인용
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" suppressHydrationWarning data-scroll-behavior="smooth" className={`${pretendard.variable} ${display.variable}`}>
      <body>
        <Splash />
        <a className="skip" href="#main">본문으로 건너뛰기</a>
        <Nav />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
