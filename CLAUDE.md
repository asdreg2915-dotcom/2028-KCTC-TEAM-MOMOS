# KCTC 2028 준비 앱

- 목적: 컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석
- 스택: Next.js(App Router) + TypeScript + Tailwind
- 모바일 우선 (커핑 테이블에서 폰으로 사용)
- 기능 하나 끝날 때마다 `npm run build`로 확인 후 커밋

## 디자인
- 화면을 디자인하거나 바꿀 때는 디자인 가이드(claude-artifacts `guide` topic=design)를 먼저 읽고 따른다
- 스타일: 카탈로그·스펙 시트 (사용자 레퍼런스: Braun 카탈로그, 모노 스펙 카드, 손글씨 메모 캘린더) — 웜그레이 바탕+흰 카드, `[ 대괄호 ]` 모노 라벨(`.label`), 원문자 ①②(`circled`), 머리카락 괘선, 큰 그로테스크 숫자, 진한 사각 뒤로가기 타일(`Header`), 손글씨 동그라미(`HandCircle`, `.pen`)는 캘린더 일정에만
- 색·글꼴 토큰은 `src/app/globals.css` 맨 위 계획 주석과 변수(`bg`, `ink`, `muted`, `line`, `tile`, `cell`, `accent`, `ok`, `bad`)만 쓴다. stone/amber 같은 기본 팔레트 직접 사용 금지
- 공통 클래스는 `src/components/ui.ts`

## 도메인
- 답안지 = 테이블 배열 그대로: 한 열이 한 세트(컵 3잔), 6세트 또는 8세트
- 칸 표시는 누를 때마다 O → X → △ → 빈칸. O가 내 답이고 세트당 하나만
- 문제 원두는 세트별이 아니라 세션 전체 목록 ("8세트 통틀어 4종")
- 캘린더(`/calendar`, `?d=YYYY-MM-DD`): 날짜별 기록 확인, 일정(Plan) 추가·삭제, 그 날짜로 답안지 시작. 날짜는 로컬 `ymd`/`parseYmd`만 사용
- 제출 후 다같이 정답 컵을 짚으며 각자 채점. 데이터는 기기 localStorage, 공유는 링크(#해시에 기록 인코딩)

@AGENTS.md
