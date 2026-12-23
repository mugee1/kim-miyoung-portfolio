/* 케이스 공용 값 (본 페이지 · 상세 페이지가 같이 씀) */
/* 스꾸 영문 이름: 12/21 미영 님 확정 (A안 SKOO — 발음 그대로, 짧고 둥근 글자) */
export const SKU_NAME = "SKOO";
/* 웨어아유 영문 이름: 12/21 브랜드 장표(v3_06_brand.png)의 "Wear R U = Where are you" 표기를 씀 */
export const WAU_NAME = "WEAR R U";
/* 분양 홈페이지(반월당역 반도유보라) 영문 이름: 12/21 사이트 브랜드명 UBORA를 그대로 씀 (A안 화면 가득 영상과 함께 반영) */
export const BANDO_NAME = "UBORA";

/* 상세가 있는 프로젝트, 최신순 (12/23). Work 목록(WorkIndex의 ITEMS)과 같은 순서로 두고, 새 프로젝트는 맨 위에 넣음.
   맨 아래 NEXT PROJECT가 이 순서를 따름: Work → 첫 번째(최신), 상세 → 그다음. 마지막 프로젝트 상세에는 NEXT PROJECT를 넣지 않음 (UBORA는 상세가 없어서 웨어아유가 마지막) */
export const PROJECTS = [
  { id: "sku", to: "/work/sku", name: "스꾸" },
  { id: "wau", to: "/work/wau", name: "웨어아유" },
];
export function nextProject(id?: "sku") {
  const { to, name } = PROJECTS[PROJECTS.findIndex((p) => p.id === id) + 1];
  return { to, name, label: "Next Project" };
}
