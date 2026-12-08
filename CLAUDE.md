# KCTC 2028 준비 앱

- 목적: 컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석
- 스택: Next.js(App Router) + TypeScript + Tailwind
- 모바일 우선 (커핑 테이블에서 폰으로 사용)
- 기능 하나 끝날 때마다 `npm run build`로 확인 후 커밋

## 디자인
- 컨셉: 운동선수들이 실제로 쓰는 훈련 기록 앱의 관례(브랜드·로고는 베끼지 않는다). 이전 디자인(레퍼런스 사진 무드보드, 카탈로그 스펙 시트, 손그림 등)은 모두 폐기됐으니 되살리지 않는다
  - 어두운 바탕 + 형광 라임 강조 하나, 큰 압축체 숫자(`.num`)가 주인공, 라벨은 작은 대문자(`.label`)
  - 기록 = 활동 카드(`SessionCard`): 제목·칩 → 지표 줄(점수·정답률·시간) → 세트 띠(`SetStrip`)
  - 아래 탭 막대(`TabBar`: 홈·캘린더·통계·규정집), 위 막대(`TopBar`)
  - 홈: 이번 주 정답률 히어로 + 7일 막대 + 세션·만점·연속, 8/6세트 시작 버튼, 최근 기록
  - 답안지(`AnswerGrid`): 한 열이 한 세트, 칸은 `rounded-cell`. 채점 맞음 초록 테두리, 틀림 빨강 테두리, 정답 위치 초록 점선
  - 통계 `/stats`: 전체/8세트/6세트 필터 한 줄 → 요약 → 최근 세션 막대 → 세트 번호별(집중력) → 정답 컵 위치별 → 원두 표 → 개인 최고 기록
  - 캘린더: 세션 수 히트맵(accent 한 색, 진하기 3단계), 일정은 점
- 규칙은 `src/app/globals.css` 맨 위에 있고 `npm run build` 전에 `scripts/design-check.mjs`가 검사한다. 어기면 빌드가 멈춘다
  - 글자 6단계만: `text-cap`(12) `text-body`(15) `text-lead`(18) `text-title`(24) `text-stat`(36) `text-hero`(64). 자간·행간은 토큰에 들어 있음
  - 간격 4px 격자(Tailwind 정수 단위, 0.5만 예외), 모서리 `rounded-card/btn/cell/mark/full`, 그림자 없음(면 색으로 구분)
  - 색 토큰만: `bg` `surface` `raised` `line` `text` `sub` `accent` `on-accent` `ok` `bad` `warn`. 작은 글씨 대비 4.5:1 이상 (스크립트가 계산)
  - 상태색(ok·bad·warn)은 늘 ✓ ✕ △ 글리프와 함께. 색만으로 뜻을 전하지 않는다
  - 차트(`Charts.tsx`): 한 색, 막대 ≤24px, 끝만 4px 둥글게, 값은 막대 위에 숫자로
  - 누르는 것은 44px 이상. 예외는 차트 막대(값이 이미 적혀 있어 누르기는 보조)
- 글꼴: Barlow(`font-sans`) + Noto Sans KR, 숫자는 Barlow Condensed(`.num`)
- 공통 클래스는 `src/components/ui.ts`(`shell`, `shellPlain`, `card`, `primaryBtn`, `secondaryBtn`, `textBtn`, `field`, `chip`), 아이콘은 `Icon.tsx`. 새 화면은 이것부터 조립한다

## 도메인
- 답안지 = 테이블 배열 그대로: 한 열이 한 세트(컵 3잔), 6세트 또는 8세트
- 칸 표시는 누를 때마다 O → X → △ → 빈칸. O가 내 답이고 세트당 하나만
- 문제 원두는 세트별이 아니라 세션 전체 목록 ("8세트 통틀어 4종")
- 캘린더(`/calendar`, `?d=YYYY-MM-DD`): 날짜별 기록 확인, 일정(Plan) 추가·삭제, 그 날짜로 답안지 시작. 날짜는 로컬 `ymd`/`parseYmd`만 사용
- 타이머는 앱에 없다. 팀은 실물 타이머(6세트 6분, 8세트 8분)를 쓰고, 원하면 결과 화면에 시간을 m:ss로 적는다(`timeMs`, `parseClock`). 적은 시간은 2027 순위 비교에 쓰인다
- 통계(`src/lib/stats.ts`): 세트 번호별·정답 컵 위치별·원두별 정답률, 개인 최고 기록(개수 → 시간), 연속 훈련일
- 규정집 `/rules`: 2026 WCTC 규정 번역본(비플)에서 경기 조항만, 2027 KCTC 기록(이름 없이 개수·시간만), 월간커피 POT 경우의 수, 팀 연습 규칙. 채점이 끝나면 2027 라운드에 넣어 본 순위를 보여준다
- 제출 후 다같이 정답 컵을 짚으며 각자 채점. 데이터는 기기 localStorage, 공유는 링크(#해시에 기록 인코딩)

@AGENTS.md
