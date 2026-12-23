@AGENTS.md

# 사이트 코드 규칙

> 작업 규칙 · 공개 순서는 상위 폴더의 `CLAUDE.md`, 색 · 글꼴 · 크기는 `../DESIGN.md`.

## 이 버전의 Next.js에서 주의할 것
- Next.js 16.5 + React 19.3. 새 API를 쓰기 전에 `node_modules/next/dist/docs/`에서 확인
- `LayoutProps<"/">` · `PageProps<"/경로">`는 전역 타입 (import 안 함)
- 동적 경로(`[v]`)에서 `params`를 Suspense 밖에서 쓰면 오류(instant-shell-url-data) → 시안처럼 개수가 정해진 페이지는 **정적 경로 여러 개**로 만듦

## 구조
| 위치 | 내용 |
| --- | --- |
| `app/page.tsx` | 첫 화면 → 소개(#about) → 작업(#work: 스꾸, 웨어아유, 분양 UBORA) → 연락(#contact). 스꾸는 화면 가득 영상 + 영문 이름(`components/cases.ts`의 SKU_NAME), 누르면 `/work/sku` |
| `app/work/page.tsx` · `WorkIndex.tsx` | Work 목록 (12/22 A안 3칸 그리드, 레퍼런스 okgocorp.com/works). Work (03) + Grid / List 전환. 그리드는 세로 카드(PC 마우스 올리면 영상, 폰은 보이면 재생), 리스트는 줄에 올리면 그림이 펼쳐짐. 상단 바 Work 버튼이 여기로 옴. 푸터 게이지는 NEXT PROJECT, 가장 최근 프로젝트로 (12/23) |
| `app/work/wau/page.tsx` | 웨어아유 상세 (12/22 스꾸와 같은 틀로 바꿈. 내용 = `docs/케이스/02_웨어아유.md`, [확인 필요] 항목 제외). 영문 이름 WAU_NAME = WEAR R U. 이미지 `public/img/wau/hi/`, 서비스 색은 `wau.css`. 로고 모양은 `logoShapes.ts`(원본을 선으로 딴 점, 시안 `/lab/wau-brand`와 같이 씀). 12/23 B안(시안 `/lab/wau-choice/b`): 디자인 결정을 앞으로, 메인 홈 결정 · 컴포넌트(`hi/kit/`) 추가, 맨 아래 피그마 프로토타입 버튼(`PROTO`). 이전 코드는 `../docs/시안/웨어아유상세_B안전_1223_page.tsx.txt` |
| `public/video/wau_reel_*.mp4` | 웨어아유 12/21 목업 확대 영상 10초만 남김 (`scripts/mockup-scene.py` 2배 렌더 → `scripts/zoom-video.py`, wide 약 1.6MB, tall 약 1.3MB) |
| `app/work/sku/page.tsx` | 스꾸 상세 (내용 = `docs/케이스/01_스꾸.md`). 12/22 내용 중심으로 바꿈: 움직임은 첫 영상이 80%로 줄어드는 것(`components/ScrollVars.tsx`)과 글자 · 구분선 · 이미지 반응(`components/TextDrift.tsx`), 색 띠(`components/ColorBand.tsx` + `work/sku/ThemeBand.tsx` + `work/color.css`), 스타일은 상세 공통 `app/work/detail.css`(`.dt-*`) + 자세한 구성 `app/work/case.css`(`.sd-*`). 예전 틀 `.cs-*`(globals.css)는 이제 안 씀. 12/23 웨어아유 흐름에 맞춤(시안 `/lab/sku-choice`): 결정 → Final Screens 순서, 버린 안 · My Part 추가. 이전 코드는 `../docs/시안/스꾸상세_흐름전_1223_page.tsx.txt` |
| `public/video/sku_reel_*.mp4` | 스꾸 하이라이트 약 15초 (12/21 고화질: wide 1920×1080 PC 약 12.5MB, tall 1080×1240 휴대폰 약 9.1MB, CRF 19). 원본: 2차 `스레드_영상/` 3개 |
| `public/img/bando/ubora-*.webp` | 반월당역 반도유보라(`/#ubora`). 가로 · 정사각형 · 세로 사선 목업에 PC와 모바일 시안을 함께 배치. `app/page.tsx`의 picture로 선택, CSS로 10초간 5% 확대. 이전 `bando_reel_*.mp4`는 보관. 제작 과정은 `../docs/시안/UBORA_목업_제작기록.md` |
| `public/video/crystal.mp4` · `.jpg` | (12/22부터 안 씀) About 크리스털 구슬 6초 반복(480px, 약 1.5MB). `scripts/crystal-ball.py`(블렌더, 180장 약 4분) → `scripts/crystal-glow.sh`(빛 번짐) → ffmpeg. 검은 배경이라 CSS `mix-blend-mode: screen`으로 얹음 |
| `app/layout.tsx` | 글꼴(Unbounded `--font-display`, Pretendard `--font-sans`), 상단 바 |
| `app/favicon.ico` · `icon1.png` · `icon2.png` · `apple-icon.png` · `opengraph-image.jpg`(+ `.alt.txt`) | 파비콘(은박 K, 12/23)과 공유 이미지. 파일 이름으로 모든 페이지에 자동 적용. 모양을 바꾸면 아이콘 네 개를 함께 바꿈. 원본 `/lab/mark3/export` |
| `app/components/FooterLoop.tsx` | 푸터 ∞ 게이지: 페이지 끝에서 더 내리면 차고, 다 차면 다음 페이지로 (첫 화면 → `/about`, About → `/work`, Work · 상세 → NEXT PROJECT, 12/23. 순서는 `cases.ts`의 `PROJECTS`(최신순)와 `nextProject()`, 마지막 프로젝트(지금은 웨어아유) 상세에는 넣지 않음. `soon`과 `SoonPopup.tsx`는 이제 본 페이지에서 안 씀). `to` · `name` · `bare`(글자 없이 게이지만, 이제 `/lab/about-grain`에서만 씀). 세 페이지 푸터는 모두 같은 Let's talk(12/23). 멈추면 0으로 |
| `app/components/DotBridge.tsx` | 프로젝트 → 푸터 (12/22 은박 가루, WebGL2): UBORA 사진이 멈춰서 보이다가(`.case-next` 280svh) 아래쪽부터 가루로 날아가 푸터 ∞로 모인 뒤 사라짐(게이지는 `FooterLoop`의 선으로만). 움직이는 동안 `#contact`에 `is-gathering`(글자가 가루 위). 연락 섹션 밖에 둠 |
| `app/components/Splash.tsx` | 여는 장면 "은박에서 물러나기"를 첫 접속에만 켜고 끔 (12/23). `<html data-splash>` on(은박만) → out(글자 들어옴) → 없음. 움직임은 `HeroFlow.tsx`의 `opening()`이 정하고 `foilRibbon.ts`가 `Shot`으로 받아 그림. 누르기 · 스크롤이면 `splash-skip`으로 빨리 감음. 한 번 본 기록은 sessionStorage `splash` |
| `app/components/ContactSection.tsx` · `CopyMail.tsx` · `TopButton.tsx` | 다섯 페이지 맨 아래 연락 부분 (12/23 A-1안, 시안 `/lab/contact`). Let's talk → 이메일 + 복사 아이콘 → ∞ 게이지(children) → 아랫줄 SNS(왼쪽 끝) · TOP(오른쪽 끝). 스꾸 · 웨어아유 상세는 `detail`. 새 상세 페이지에도 `<ContactSection detail>`을 넣고(다음 프로젝트가 있으면 안에 `<FooterLoop {...nextProject("id")} />`, `nextProject`의 id 타입에도 추가), `cases.ts`의 `PROJECTS`와 `WorkIndex`의 `ITEMS` 맨 위에 추가 |
| `app/components/Nav.tsx` | 가운데 알약 바, 지금 보는 섹션에 파란 점. Contact는 지금 페이지 맨 아래 연락 부분으로 내려감(12/23) |
| `app/components/heroMotion.ts` · `dotPainter.ts` · `app/about/ribbonField.ts` | 예전 점 엔진, 은박을 못 그리는 기기의 랜딩에서만 씀(반응: 기울기 · 물결 · 스크롤 속도), 점 그리기(WebGL, 안 되면 2D), About 뫼비우스 띠 모양 (12/22) |
| `app/components/foilRibbon.ts` | 랜딩 ∞ · About 띠가 같이 쓰는 은박 (12/22, 고운 모래 입자 + 진주색 은박). WebGL2로 자리 · 빛 · 그림자 계산, `intro`가 true면 랜딩(흩어짐 → 구 → ∞, 가벼운 빛 계산). 느리면 해상도를 스스로 낮춤. 안 되면 랜딩은 예전 점, About은 정지 그림. 셰이더 · 명령 뒤에 한 줄 주석을 붙일 때 같은 줄의 다음 명령을 가리지 않게 주의 |
| `app/components/HeroFlow.tsx` · `heroField.ts` | 첫 화면 → 소개: 점 ∞ 스크롤(흩어짐 → 구 → ∞ → 클로즈업 → 큰 영문 → 설명 → About). 모양 계산은 heroField (시안 `/lab/hero` · `/lab/flow`와 같이 씀). `AboutDots.tsx`는 12/21 삭제 |
| `app/globals.css` | 모든 스타일. 색은 `--bg --ink --ink-2 --muted --line --blue`, 좌우 끝 `--edge` |
| `app/lab/` | 시안 (GridSphere.tsx = 점이 모여 구가 되는 움직임, strength/1~4. strength/5는 코드 삭제로 빈 화면. squishy = 말랑 구슬 3색 시안, squishy/ref = 릴스 재현 연습(@madebystudiojq), 둘 다 본 페이지 미반영. about-grain = About 복사본, 띠 시안: ?v=grain · sand · silk, 색 · 질감 ?v=1~6) |
| `docs/위임로그/김미영.md` | 위임 로그 (12/23까지 보관용, 새 기록은 `../docs/변경기록.md`) |

## 만들 때
- 색 · 크기는 CSS 변수와 DESIGN.md 값만. 새 색 추가 ❌
- 움직임에는 `prefers-reduced-motion` 처리
- 다 만들면 `npx tsc --noEmit` → 1440 · 390에서 확인 (가로 넘침 = `scrollWidth`가 `innerWidth`와 같은지)
- 이미지 · 글에 키 · 토큰 · 개인정보 넣지 않음
