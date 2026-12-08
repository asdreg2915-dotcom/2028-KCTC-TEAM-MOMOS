# KCTC 2028 준비 앱

- 목적: 컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석
- 스택: Next.js(App Router) + TypeScript + Tailwind
- 모바일 우선 (커핑 테이블에서 폰으로 사용)
- 기능 하나 끝날 때마다 `npm run build`로 확인 후 커밋

## 디자인
- 화면을 디자인하거나 바꿀 때는 디자인 가이드(claude-artifacts `guide` topic=design)를 먼저 읽고 따른다
- 스타일: Balsamiq 와이어프레임 — 흑백 손그림 윤곽(`.sketch*`), 진회색 툴바(`TopBar`), 노란 메모(`note`)만 강조색, 제목·버튼·숫자는 `font-hand`(Balsamiq Sans + Gaegu)
- 색·글꼴 토큰은 `src/app/globals.css` 맨 위 계획 주석과 변수(`bg`, `ink`, `main`, `note`, `chrome`, `ok`, `bad` …)만 쓴다. stone/amber 같은 기본 팔레트 직접 사용 금지
- 공통 클래스는 `src/components/ui.ts`

## 도메인
- 답안지 = 테이블 배열 그대로: 한 열이 한 세트(컵 3잔), 6세트 또는 8세트
- 칸 표시는 누를 때마다 O → X → △ → 빈칸. O가 내 답이고 세트당 하나만
- 문제 원두는 세트별이 아니라 세션 전체 목록 ("8세트 통틀어 4종")
- 제출 후 다같이 정답 컵을 짚으며 각자 채점. 데이터는 기기 localStorage, 공유는 링크(#해시에 기록 인코딩)

@AGENTS.md
