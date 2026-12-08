# KCTC 2028 준비 앱

- 목적: 컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석
- 스택: Next.js(App Router) + TypeScript + Tailwind
- 모바일 우선 (커핑 테이블에서 폰으로 사용)
- 기능 하나 끝날 때마다 `npm run build`로 확인 후 커밋

## 디자인
- 기준은 사용자가 준 레퍼런스 사진들이다. 이전 디자인(카탈로그 스펙 시트, Balsamiq 손그림 등)은 폐기됐으니 되살리지 않는다
  - 검은 바탕 + 둥근 큰 패널(`.panel`), 진한 둥근 사각 아이콘 타일(`IconTile`), 연보라 말풍선(`Bubble`)
  - 홈: 크림 무드보드(소문자 큰 월 이름, 흩어진 답안지 썸네일, 모노 원두 이름 줄) + 회색 제품 카드(`NewSheetCards`: 옆 홈 `Notch`, 큰 모노 코드, 슬라이더 `Track`) + 폴라로이드 기록(`Polaroid`, `MMDD_8SET.jpg` 캡션)
  - 답안지(`CupGrid`): 검은 커핑 테이블 위 흰 커핑볼을 위에서 본 모습, 표시는 손으로 그은 O/X/△
  - 문제 원두(`BeanSet`): Braun 카탈로그 목록(원문자, 굵은 이름, 머리카락 괘선)
  - 캘린더: 흰 종이 달력, 굵은 그로테스크 숫자, 손글씨(`.pen`, `HandCircle`)와 연보라 형광펜(`.marker`)
- 색·글꼴은 `src/app/globals.css`의 토큰만 쓴다: `frame` `frame-ink` `frame-muted` `tile-dark` `paper` `cream` `fog` `fog-in` `ink` `muted` `line` `table` `cup` `coffee` `accent` `ok` `bad`. Tailwind 기본 팔레트(stone, amber 등) 직접 사용 금지
- 글꼴: 그로테스크(`font-sans`), 모노 라벨·코드(`font-mono`, `[ 대괄호 ]`), 손글씨(`font-pen`)는 캘린더에만
- 공통 클래스는 `src/components/ui.ts`, 작은 조각은 `src/components/bits.tsx`

## 도메인
- 답안지 = 테이블 배열 그대로: 한 열이 한 세트(컵 3잔), 6세트 또는 8세트
- 칸 표시는 누를 때마다 O → X → △ → 빈칸. O가 내 답이고 세트당 하나만
- 문제 원두는 세트별이 아니라 세션 전체 목록 ("8세트 통틀어 4종")
- 캘린더(`/calendar`, `?d=YYYY-MM-DD`): 날짜별 기록 확인, 일정(Plan) 추가·삭제, 그 날짜로 답안지 시작. 날짜는 로컬 `ymd`/`parseYmd`만 사용
- 제출 후 다같이 정답 컵을 짚으며 각자 채점. 데이터는 기기 localStorage, 공유는 링크(#해시에 기록 인코딩)

@AGENTS.md
