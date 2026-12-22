"use client";
import { useState } from "react";
import ColorBand, { type Swatch } from "../../components/ColorBand";

const night: Swatch[] = [
  { name: "Surface", hex: "#0B1020", use: "도크 · 카드 면", note: "배경이 비치는 어두운 유리의 바탕색이에요." },
  { name: "Ink", hex: "#F5F1EA", use: "기본 글자", note: "밤 배경 위에 쓰는 따뜻한 흰색이에요.", fg: "dark" },
  { name: "Ink Sub", hex: "#B8BCC9", use: "보조 글자", note: "보조 설명과 입력칸 안내에 써요.", fg: "dark" },
  { name: "Accent", hex: "#C8363D", use: "주 버튼", note: "한 화면에서 가장 중요한 버튼 하나에만 써요." },
  { name: "On Accent", hex: "#FFFFFF", use: "버튼 글자", note: "레드 위에서 대비가 약 5.2:1이에요.", fg: "dark" },
  { name: "Plate", hex: "#F8E3B0", use: "명판 입력칸", note: "세 테마에서 모두 같은 색을 써요.", fg: "dark" },
  { name: "Glow", hex: "#F2C46D", use: "불빛 장식", note: "불빛과 반짝임을 표현할 때 써요.", fg: "dark" },
];
const day: Swatch[] = [
  { name: "Surface", hex: "#FFFFFF", use: "도크 · 카드 면", note: "밝은 하늘 배경에 맞춘 흰 유리예요.", fg: "dark" },
  { name: "Ink", hex: "#2B3157", use: "기본 글자", note: "흰 면 위에서 대비가 12.5:1이에요." },
  { name: "Ink Sub", hex: "#5A6187", use: "보조 글자", note: "흰 면 위에서 대비가 약 6:1이에요." },
  { name: "Accent", hex: "#FF7A85", use: "주 버튼", note: "흰 글자는 대비가 2.5:1이라 남색 글자를 올렸어요.", fg: "dark" },
  { name: "On Accent", hex: "#2B3157", use: "버튼 글자", note: "코랄 위에서 대비가 5.0:1이에요." },
  { name: "Plate", hex: "#F8E3B0", use: "명판 입력칸", note: "세 테마에서 모두 같은 색을 써요.", fg: "dark" },
  { name: "Glow", hex: "#8A5D08", use: "강조 글자", note: "밝은 면에서도 읽히도록 진하게 바꿨어요." },
];

export default function ThemeBand() {
  const [birthday, setBirthday] = useState(false);
  return (
    <>
      <div className="cb-tabs" role="group" aria-label="테마 고르기">
        <button type="button" aria-pressed={!birthday} onClick={() => setBirthday(false)}>크리스마스 · 새해</button>
        <button type="button" aria-pressed={birthday} onClick={() => setBirthday(true)}>생일</button>
      </div>
      <ColorBand items={birthday ? day : night} main={3} />
    </>
  );
}
