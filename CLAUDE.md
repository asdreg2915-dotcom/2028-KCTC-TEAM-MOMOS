# KCTC 2028 준비 앱

- 목적: 컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석
- 스택: Next.js(App Router) + TypeScript + Tailwind
- 모바일 우선 (커핑 테이블에서 폰으로 사용)
- 기능 하나 끝날 때마다 `npm run build`로 확인 후 커밋
- 사용자는 모바일로 진행을 지켜본다: 화면을 바꾸는 작업은 중간중간(화면 하나 끝날 때마다·커밋 전) 폰 크기(iPhone 13, 2x) 캡처를 화면별로 보낸다. 캡처는 `.preview/`(git 제외)에 둔다

## 디자인
- 레퍼런스: 앱스토어 상위 러닝/러닝코칭 앱(Strava · Nike Run Club · Runna)의 장르 관례. 로고·이름·고유 그래픽은 베끼지 않는다. 이전 디자인들(사진 무드보드, 카탈로그 스펙 시트, 손그림 등)은 폐기
  - 색: 모노 + 코랄 (사용자가 고른 레퍼런스 캡처에서 색만 따옴, 글꼴은 그대로). 연회색 바탕 `#F4F4F4` · 흰 카드 · 푸른 검정 잉크 하나가 강조(accent = 8세트·주 버튼), 코랄은 6세트(alt)에만. 나이키식 검정 바탕 + 형광 연두는 버림
  - 첫 로딩 스플래시(`Splash`, layout에 있음): 화면 가운데 MOMOS COFFEE → 선 → KCTC 로고(연도만 2028로 바꾼 팀 내부용)가 차례로 올라왔다가 화면째 사라지며 기록 화면이 나온다(2.3초, 누르면 건너뜀, 같은 탭 새로고침 땐 안 나옴). 홈 머리줄에는 로고를 두지 않는다. `public/brand/*.png`는 투명 마스크라 글자색을 따른다. 그 밖의 브랜드 로고는 쓰지 않는다
  - 러닝 기록 화면 관례 → 타이머: 화면을 채우는 굵은 기울임 숫자(`.num-x text-clock`), 둥근 큰 시작 버튼, 남은 시간 막대
  - 화면 구성은 그대로 둔다 (사용자가 새 구성을 되돌렸다): 홈 = 이번 주 정답률 카드(7일 막대 + 세션·만점·연속) → 8/6세트 시작 버튼 → 최근 기록. 기록 카드(`SessionCard`) = 제목·칩 → 지표 줄 → 세트 띠(`SetStrip`). 결과 = 점수·정답률·시간 카드 → 답안지 채점 → 2027 순위(`Placement`)
  - 답안지(`AnswerGrid`): 한 열이 한 세트, 칸은 `rounded-cell`. 채점 맞음 초록 테두리, 틀림 빨강 테두리, 정답 위치 초록 점선
  - 통계 `/stats`: 전체/8세트/6세트 필터 한 줄 → 요약 → 최근 세션 막대 → 세트 번호별 → 정답 컵 위치별 → 원두 표 → 개인 최고 기록
  - 캘린더: 세션 수 히트맵(accent 한 색, 진하기 3단계), 일정은 점. 아래 탭 막대(`TabBar`), 위 막대(`TopBar`)
- 규칙은 `src/app/globals.css` 맨 위에 있고 `npm run build` 전에 `scripts/design-check.mjs`가 검사한다. 어기면 빌드가 멈춘다
  - 글자 7단계만: `text-cap`(12) `text-body`(15) `text-lead`(18) `text-title`(24) `text-stat`(36) `text-hero`(72) `text-clock`(120, 타이머 전용). 자간·행간은 토큰에 들어 있음
  - 간격 4px 격자(Tailwind 정수 단위, 0.5만 예외), 모서리 `rounded-card/btn/cell/mark/full`(주 버튼은 알약 `full`), 그림자 없음(면 색으로 구분)
  - 색 토큰만: `bg` `surface` `raised` `line` `text` `sub` `accent` `on-accent` `alt` `ok` `bad` `warn`. 작은 글씨 대비 4.5:1 이상 (스크립트가 계산)
  - 훈련 종류 색(`TYPE` in `ui.ts`): 8세트 = accent(준결선·결선 규격), 6세트 = alt(예선·본선 규격)
  - 상태색(ok·bad·warn)은 채점 전용이고 늘 ✓ ✕ △ 글리프와 함께. 색만으로 뜻을 전하지 않는다
  - 차트(`Charts.tsx`): 한 색, 막대 ≤24px, 끝만 4px 둥글게, 값은 막대 위에 숫자로
  - 3칸 지표 줄은 모든 화면에서 `metrics`(ui.ts, `grid grid-cols-3 gap-2`)로 같은 열(카드 안 x = 32 · 143 · 255)에 선다. 기준 그리드는 Figma "MOMOS 트라이앵귤레이션 · 레이아웃 그리드" 파일(390 폭, 6열·여백 32·거터 8)
  - 카드 간격을 바꿀 때는 `card`(gap-4 포함)가 아니라 `cardBase` + `gap-N`
  - 누르는 것은 44px 이상. 예외: 차트 막대(값이 이미 적혀 있음), 답안지 칸(8열이 한 화면에 들어가는 것이 우선, 카드 폭을 나눠 최대 56px)
- 글꼴: Barlow(`font-sans`) + Noto Sans KR, 숫자는 Barlow Condensed — `.num`(굵게), `.num-x`(800 기울임, 히어로 숫자·타이머)
- 공통 클래스는 `src/components/ui.ts`(`shell`, `shellPlain`, `card`, `cardBase`, `metrics`, `primaryBtn`, `smallPrimaryBtn`(입력칸 옆), `secondaryBtn`, `textBtn`, `field`, `chip`, `TYPE`), 아이콘은 `Icon.tsx`. 새 화면은 이것부터 조립한다
  - 조각: `ResultCard`(답안지·공유 공용), `Timer`(`ReadyScreen`·`RunningClock`·`SoundToggle`), `MoreMenu`(⋯ 메뉴), `NoteField`(0.5초 멈추면 저장), 타이머 로직은 `src/lib/useCountdown.ts`
  - 카드 밖 소제목은 `text-lead font-bold`, 카드 안 라벨은 `.label`, 설명 글은 `text-cap text-sub`
  - 브라우저 기본 모양도 디자인이다: 한국어 어절 줄바꿈(`keep-all`), 초점 링·선택 색·캐럿은 accent (globals.css base)
  - 한 파일 250줄 이내. 넘으면 조각으로 나눈다
  - 데이터가 아직 없을 때(첫 그림)도 빈 화면 대신 머리줄·탭 막대는 그린다. 예상 못 한 오류는 `app/error.tsx`(이 Next 버전은 `retry` prop)

## 도메인
- 답안지 = 테이블 배열 그대로: 한 열이 한 세트(컵 3잔), 6세트 또는 8세트
- 칸 표시는 누를 때마다 O → X → △ → 빈칸. O가 내 답이고 세트당 하나만
- 문제 원두는 세트별이 아니라 세션 전체 목록 ("8세트 통틀어 4종")
- 캘린더(`/calendar`, `?d=YYYY-MM-DD`): 날짜별 기록 확인, 일정(Plan) 추가·삭제, 그 날짜로 답안지 시작. 날짜는 로컬 `ymd`/`parseYmd`만 사용
- 타이머: 6세트 6:00, 8세트 8:00 역카운트(KCTC 예선·본선 / 준결선·결선). "시작"을 눌러야 답안지가 열리고, 시작 시각(`startedAt`)을 저장해 새로고침해도 이어진다
  - 시간 알림은 대회와 같다(8분: 4·3·2·1분·30초, 6분: 3·2·1분·30초): 화면 + 진동 + 한국어 음성(끌 수 있음), 풀이 중 화면 꺼짐 방지
  - 제출 = "타임": 그 순간 시간이 멈추고 초 단위로 `timeMs`에 기록. 0:00이 되면 제한 시간으로 자동 제출
  - "타이머 없이 기록"(`untimed`)도 가능, 기록 시간은 결과 화면에서 m:ss로 고칠 수 있다(`parseClock`). "답안 다시 고치기"는 타이머 없이 열린다
- 통계(`src/lib/stats.ts`): 세트 번호별·정답 컵 위치별·원두별 정답률, 개인 최고 기록(개수 → 시간), 연속 훈련일
- 규정집 `/rules`: 2026 WCTC 규정 번역본(비플)에서 경기 조항만, 2027 KCTC 기록(이름 없이 개수·시간만), 월간커피 POT 경우의 수, 팀 연습 규칙. 채점이 끝나면 2027 라운드에 넣어 본 순위를 보여준다
- 제출 후 다같이 정답 컵을 짚으며 각자 채점. 데이터는 기기 localStorage, 공유는 링크(#해시에 기록 인코딩)

@AGENTS.md
