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
  title: { default: "Kim Miyoung — I design from your side.", template: "%s — Kim Miyoung" },
  description: "Product Designer 김미영의 포트폴리오. 스노우볼 롤링페이퍼 스꾸, AI 코디 진단 앱 웨어아유.",
  openGraph: { title: "Kim Miyoung — I design from your side.", description: "Product Designer 김미영의 포트폴리오", type: "website", locale: "ko_KR" },
  twitter: { card: "summary_large_image" },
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
