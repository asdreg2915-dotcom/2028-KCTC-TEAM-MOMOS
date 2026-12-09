# KCTC 2028 준비 앱

- 목적: 컵테이스터스 대회 대비 트라이앵귤레이션 훈련 기록·분석
- 스택: Next.js(App Router) + TypeScript + Tailwind
- 모바일 우선 (커핑 테이블에서 폰으로 사용)
- 기능 하나 끝날 때마다 `npm run build`로 확인 후 커밋
- 사용자는 모바일로 진행을 지켜본다: 화면을 바꾸는 작업은 중간중간(화면 하나 끝날 때마다·커밋 전) 폰 크기(iPhone 13, 2x) 캡처를 화면별로 보낸다. 캡처는 `.preview/`(git 제외)에 둔다

## 디자인
- 레퍼런스: 앱스토어 상위 러닝/러닝코칭 앱(Strava · Nike Run Club · Runna)의 장르 관례. 로고·이름·고유 그래픽은 베끼지 않는다. 이전 디자인들(사진 무드보드, 카탈로그 스펙 시트, 손그림 등)은 폐기
  - 색: 모노 + 코랄 (사용자가 고른 레퍼런스 캡처에서 색만 따옴, 글꼴은 그대로). 연회색 바탕 `#F4F4F4` · 흰 카드 · 푸른 검정 잉크 하나가 강조(accent = 8세트·주 버튼), 코랄은 6세트(alt)에만. 나이키식 검정 바탕 + 형광 연두는 버림
  - 첫 로딩 스플래시(`Splash`, layout에 있음): 브랜드 + 대회 관례 — MOMOS COFFEE(주인공, 크게) → "ROAD TO" → KCTC 로고(작게, 연도만 2028로 바꾼 팀 내부용) 세로 배열. `×` 가로 배열(콜라보로 읽힘)은 쓰지 않는다. 2.3초 뒤 사라지고 홈으로 열었으면 프로필 고르기·만들기(`ProfileGate`)가 이어진다. 누르면 건너뜀, 같은 탭 새로고침 땐 안 나옴. `public/brand/*.png`는 투명 마스크라 글자색을 따른다. 그 밖의 브랜드 로고는 쓰지 않는다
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
- 공통 클래스는 `src/components/ui.ts`(`shell`, `shellPlain`, `card`, `cardBase`, `metrics`, `primaryBtn`, `smallPrimaryBtn`(입력칸 옆), `secondaryBtn`, `textBtn`, `field`, `chip`, `choice`(고르는 알약), `TYPE`), 아이콘은 `Icon.tsx`. 새 화면은 이것부터 조립한다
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
- 내 선반(`/shelf`, 프로필에서 진입): 운동 테마 없이 커피 소품. 기존 핵심 화면·기능은 건드리지 않는다
  - 홈 오른쪽 위 프로필 자리 = `shelf/Avatar`: 꾸민 캐릭터가 가운데, 스푼 등급은 오른쪽 아래에 배경 없이 스푼 하나만 작게 겹침(판정 전이면 스푼 없음, 집계 중·계산 전이면 흐리게). 누르면 /profile
  - 캐릭터 `shelf/Mascot`: 오리지널 원두 마스코트, 200×200 같은 좌표계 SVG 레이어(발→몸→옷→팔→얼굴→안경→목 장식→손에 든 것→머리 장식→모자, 소품은 `shelf/MascotParts`), 손그림 흔들림은 feTurbulence 필터. 원두 색은 로스팅으로 부른다: 약배전·중배전·강배전(강배전은 눈 둘레를 밝게). 꾸미기 항목·이름은 `lib/shelf/look.ts`(`LOOK_OPTIONS`), 예전 저장값(latte/beret/ribbon/apron)은 `toLook`이 옮긴다. 조합은 프로필별 저장(`lib/shelf/store`, 키 `kctc-momos:shelf:v1`)
  - 스푼 등급(`lib/shelf/grade.ts`): 브론즈→실버→골드→다이아→플래티넘, 손잡이 모양이 다 다름(`shelf/Spoon`). 평균 내지 않는다: 참석률로 상한 → 그 안에서 정답률까지 채운 최고 등급. 기준·기간은 `/shelf/settings`(기본 60/50·75/65·85/80·95/90, 28일). 정기 집계는 매주 월요일 0시(KST), 끝난 일정·채점 끝난 답만, 취소·면제 제외, 같은 문제는 첫 유효 답만. 표본 부족은 '집계 중'(강등 없음). 강등은 참석률이 지금 등급 유지 기준 아래일 때만(정답률 하락만으로는 안 내림), 이유 문장을 남긴다
  - 목표 컵(`lib/shelf/goals.ts`, `shelf/Cup`): 10종(참석 5 · 채점 5: 첫 참석, 누적 5·10회, 4주 연속, 한 달 참석 90%, 정답 10·30·100문제, 첫 만점 = 6세트 이상 답안지 전부 정답, 한 달 정답률 90%), 6~10번째 그림은 `shelf/CupsMore`. 실루엣·손잡이·무늬·재질이 다 다름. 한 번만 지급, 강등돼도 회수 없음
  - 판정은 서버 `app/api/shelf/evaluate`(시각은 서버 시계, 가진 컵은 다시 안 줌) → 기기에 적기만 한다. 보관은 기기 localStorage, 팀 저장을 켠 기기는 서버(Blob)와 맞춘다
  - 참석 기록은 앱에 없다 → 실제 프로필은 등급을 계산하지 않고 '등급 계산 전'. 채점은 연결돼 있어(세트 = 문제) 정답 목표 컵은 실제로 받는다. 규칙 확인은 '데모' 탭(시나리오 5개, 늘 '데모 데이터' 표시, scope `demo:<id>`로 따로 저장)
  - 선반 `shelf/Shelf`: 아이보리 벽 + 얇은 금속 프레임 + 밝은 판, 2단 × 3칸. 탭만으로 놓기·옮기기(찬 칸이면 서로 바꿈)·바꾸기·내리기. 내린 컵은 컬렉션에 남음. 컵·판만 부드러운 그림자(`.soft-drop` `.board-drop`, 나머지 UI는 그림자 없음). 그림 색은 globals.css의 그림 전용 토큰(`--ivory` `--metal` `--spoon-*` 등)
  - 테스트: `npm test`(판정 규칙, node:test), 모바일 e2e는 Playwright로 상한·강등·집계 중 보호·중복 지급·강등 후 컵 유지·새로고침 유지 확인
- 통계(`src/lib/stats.ts`): 세트 번호별·정답 컵 위치별·원두별 정답률, 개인 최고 기록(개수 → 시간), 연속 훈련일
- 규정집 `/rules`: 2026 WCTC 규정 번역본(비플)에서 경기 조항만, 2027 KCTC 기록(이름 없이 개수·시간만), 월간커피 POT 경우의 수, 팀 연습 규칙. 채점이 끝나면 2027 라운드에 넣어 본 순위를 보여준다
- 제출 후 다같이 정답 컵을 짚으며 각자 채점. 데이터는 먼저 기기 localStorage, 공유는 링크(#해시에 기록 인코딩)
- 팀 저장(`lib/sync`, `app/api/sync`, 프로필 화면 `SyncCard`): 팀 코드(`SYNC_TEAM_CODE`)를 넣은 기기만 서버와 맞춘다. 배포는 Vercel 프로젝트 하나(`2028-kctc-team-momos1.vercel.app`, GitHub 연결 — 브랜치에 푸시하면 자동 배포). 환경변수는 `.env.example`, 바꾸면 다시 배포해야 들어간다
  - 단위 = 기록 하나(키 `p:` 프로필 `s:` 세션 `n:` 일정 `l:` 캐릭터 `c:` 선반 `settings`). 저장소가 바뀌면 `track`이 바뀐 키에 시각을 찍고, 병합(`merge.ts`)은 키마다 나중 시각이 이김. 지운 건 삭제 표시로 남김. 받은 컵은 합집합. 지금 쓰는 프로필 · 데모 선반은 기기마다 따로
  - 저장소: 1) Vercel Blob 비공개(연결 시 `BLOB_STORE_ID`+OIDC 또는 `BLOB_READ_WRITE_TOKEN`, 기기마다 문서 하나 `momos-sync/devices/<기기>.json`, 서로 안 덮어씀) 2) 구글 시트(Apps Script `docs/sheets-sync.gs`, '기기' 탭 원본 + '기록' 탭 사람용 표). 읽기는 되는 곳 모두 합치고, 쓰기는 처음 성공한 곳. 6초 넘으면 다음으로, 실패한 곳은 1분 건너뜀
  - 받아 적을 때는 `replaceDb`/`replaceShelf`(시각 안 찍음). 테스트 `tests/sync.test.ts`, 로컬 시험은 `SYNC_FILE_DIR`

@AGENTS.md
