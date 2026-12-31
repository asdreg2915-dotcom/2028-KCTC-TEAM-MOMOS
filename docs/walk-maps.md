# 산책 지도 넓히기 — 에이전트용 작업 안내

> **2026-12-26 부터**: 2D 그림 규칙 · 영도 구성은 `CLAUDE.md` 의 '산책 2D 최신 규칙'을 먼저 따른다(직선 · 매트 · 얼굴 없음, 영도는 로스터리 둘레 몇 골목). 영도 2D 를 실제 지도로 되돌리거나 넓히지 말 것. 다음 할 일: 온천장점 · 마린시티점 전용 그림(사용자에게 실제 모습 확인), 다른 장소도 바둑판 대신 영도처럼 작고 촘촘하게(사용자 확인 뒤).

`/walk` 산책 지도는 **실물 위치 데이터를 우리 그림으로 다시 짠 동네**다(2D · 3D 같은 데이터). 이 문서 하나로 새 세션(사람이 시키든, 매일 도는 예약 작업이든)이 이어서 넓히고 다듬는다. 한 번에 '할 일 목록'의 한 항목만 하고, 끝나면 '끝내기'를 다 지킨다.

## 바로 붙여 넣는 요청문

> `docs/walk-maps.md`를 읽고 따라. '할 일 목록'에서 아직 안 한 것 중 맨 위 하나를 골라 산책 지도(2D · 3D)를 넓히거나 다듬어줘. 끝내기 절차대로 검사 · 캡처 · 커밋 · 푸시하고 할 일 목록을 갱신해.

## 데이터 (실물 → 그림)

- 출처: **Overture Maps**(AWS S3 공개 데이터, OpenStreetMap 등에서 옴, ODbL · CDLA) + **국토교통부 브이월드** 건물(도로명주소 건물 `LT_C_SPBD`: 실제 발자국 · 지상 층수 · 이름). 화면 왼쪽 아래 출처 표시(`© OpenStreetMap contributors · Overture Maps · 국토교통부 브이월드`)는 지우지 않는다.
- **카카오 지도 · 로드뷰 데이터는 쓰지 않는다**(약관: 저장 · 2차 제작 금지). 카카오는 '로드뷰' 화면에서 띄우기만.
- overpass-api.de · download.geofabrik.de · api.vworld.kr 는 이 클라우드에서 직접 연결이 안 됨(해외 접속 막힘으로 보임). 브이월드는 **우리 서버 대리 경로** `/api/walk/vworld`(Vercel 서울 지역 `icn1`, `vercel.json`, 열쇠 = Vercel 환경변수 `VWORLD_KEY`, 정해 둔 장소 범위만)를 거쳐 받는다. 열쇠 값은 코드 · 문서 · 채팅에 쓰지 않는다.
- 흐름:
  1. `scripts/osm-places.mjs` — 장소마다 가운데 좌표(가게 자리) + 가로 · 세로 반폭(m). **넓히기 = hx · hy 키우기, 새 장소 = 줄 추가**(+ `src/lib/walk/places.ts` 에도 같은 id).
  2. `pip install pyarrow shapely` → `python3 scripts/overture_fetch.py [id…]` — 건물 · 길 · 물(바다 포함) · 땅 · 공원 · 시설을 장소 상자로 잘라 `.cache/overture/<id>.json`(git 제외). 파일 색인은 `.cache/overture/index-<release>.json` 에 남아 다음엔 빠름(처음엔 몇 분).
  3. `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node scripts/vworld_fetch.mjs [id…]` — 배포된 서버에서 그 장소 건물을 받아 `.cache/vworld/<id>.json`(git 제외). **서버는 `src/lib/walk/areas.ts` 범위만 받으므로, 범위를 넓히면 `osm-places.mjs` 와 `areas.ts` 를 같이 고치고(테스트가 검사) 먼저 푸시 → 배포 끝난 뒤에 받는다.** 받기가 안 되면(서버 오류 등) 이 단계는 건너뛰어도 Overture 건물로 지도가 만들어진다.
  3-1. `python3 scripts/overture_places.py [id…]` — Overture places(CDLA)의 실제 가게 이름 · 자리를 `.cache/overture/<id>-places.json` 에. 빌드가 그 자리 건물에 간판(`TownBldg.s`)으로 붙임.
  4. `node scripts/osm-build.mjs [id…]` — 그림 좌표(위 = 북, 1m = 6단위)로 바꾸고 소품을 얹어 `public/walk/<id>.json`(커밋함). 간판(`addShops`) → **32m 바둑판 마을로 다시 짜기**(`scripts/town-grid.mjs` `gridTown`: 길은 가로 · 세로만(사선은 ㄱ자), 빈 구획 둘레 골목, 물 · 공원은 칸 단위, 구획마다 건물 1~2채를 정해진 자리에만(큰 건물 · 혼자 있는 건물은 구획 폭을 거의 다 씀, 빈 구획은 잔디 화단 + 나무 `gardens`) — 정면 그림 건물과 길 방향이 맞고 겹치지 않게). 소품: `scripts/osm-decor.mjs`(공원 · 숲에 나무 드문드문, 큰길 가로수 30m 마다 한쪽씩, 바다에 배, 공원 · 물 이름표 8개까지 — 길 이름은 시야를 가려 안 씀). 건물 종류 · 층수는 `osm-build.mjs` 의 `useKind`(브이월드 용도 코드) · `bkind`(Overture) · `levels`. 종류를 늘리면 `BldgKind`(town.ts) · `palette.ts` · 2D `BldgFront`/`frontParts` · 3D `bldg3d.ts` 를 같이 고친다. 브이월드 캐시가 있으면 그 건물을 쓰고, 가운데가 그 안에 들어가지 않는 Overture 건물(과 모모스 건물)만 덧붙인다(`vworldBldgs`).
- 실물 좌표 찾기(가게 · 명소): Overture places 테마에서 이름으로 찾는다(예: '모모스 로스터리&커피바' 35.0962, 129.0425).

## 코드

| 무엇 | 파일 |
|---|---|
| 데이터 모양 · 부딪힘(건물 · 물 · 다리 · 나무) · 시작 자리 · 높이 | `src/lib/walk/town.ts` |
| 2D 화면(정면 그림 건물, 캐릭터 둘레만 그림, 남쪽 물건은 앞 층, 가려지면 흐린 캐릭터, 속도 `TOWN_SPEED`) | `src/components/walk/town/TownStage2D.tsx` |
| 2D 건물(정면 그림, 종류별) / 조각(간판 `Signboard` 포함) / 색 | `town/BldgFront.tsx` / `town/frontParts.tsx` / `town/palette.ts`(공용) |
| 2D 바닥 · 길 · 미니맵 | `town/TownGround.tsx` |
| 3D 화면(three.js, 높이서 내려다보며 따라가는 카메라, 높은 건물 앞에서만 당겨짐, 2D 캐릭터를 발 자리에 겹침) / 3D 장면 / 3D 건물(낮고 통통 `bldgTall3d`) / 휜 세상(동물의 숲식 `BEND`, 바닥 잘게 나누기) / 가게 간판(가까운 45m 만) | `town/TownStage3D.tsx` / `town/scene3d.ts` / `town/bldg3d.ts` / `town/bend3d.ts` / `town/signs3d.ts` |
| 조작(조이스틱 · 키보드) | `walk/useStick.tsx` |
| 영도 로스터리 안(배치 · 부딪힘 = 가구 사각형을 건물로 쓴 `Town`) / 방 껍데기 / 가구 그림 | `src/lib/walk/interior.ts` / `walk/interior/RoomShell.tsx` / `walk/interior/FurnArt.tsx` · NPC `walk/interior/Staff.tsx` · 주문 `lib/walk/cafeMenu.ts` + `walk/interior/useCafe.ts` + 대화창 `NpcTalk.tsx`(매장 · 포장) · 탁자 앉기 `TABLES` + `TownStage2D seat` · 원두 진열장 `walk/interior/BeanShelf.tsx` + 봉투 그림 `BeanPack.tsx` + 원두 자료 `lib/walk/beans.ts`(momos.co.kr/shop 그대로, 바뀌면 다시 읽어 고침) (`TownStage2D interior`, 들어가기 · 나가기 · 주문은 `app/walk/WalkView.tsx`) |
| 나무 · 소품 그림(새 소품은 여기) | `walk/WorldArt.tsx` · `WorldProps.tsx` · `StreetProps.tsx`, 종류 `lib/walk/world.ts` |

## 지켜야 할 것

- 느낌: "비슷한데 귀엽고 하찮게". 건물은 실물과 닮을 필요 없고 **이름(실제 가게)으로 친숙하게**. 층수는 줄여서 세우고(`bldgTall` · `bldgTall3d` — 캐릭터 키의 1~2.5배 / 3D 2~5배), 손그림 펜 선.
- **바둑판을 깨지 않기**(사용자 요청): 사선 길 · 바둑판 밖 건물 · 겹치는 건물을 다시 만들지 않는다. 건물은 `gridTown` 의 구획 자리에만. 나무는 `osm-decor` 솎기 비율을 지킨다. 화면 위 글자는 최소(장소 알약 한 줄 · m, 길 이름 없음, 간판은 가게만).
- 속도: 걷기는 달리기보다 조금 느리게(`TOWN_SPEED` walk 260 · run 400, 실내는 upm 에 맞춰 줄임).
- 디자인 규칙(`scripts/design-check.mjs`): 색은 토큰만(2D `var(--x)`, 3D 는 CSS 에서 읽음 — 새 색은 `globals.css` `:root` 그림 토큰에 추가), 한 파일 250줄 이내, 임의 값 클래스(`-[…]`) 금지, 그림자 클래스 금지.
- 폰 성능: 2D 는 칸(CHUNK) 둘레만 그림, 3D 는 덩어리 하나로 합침. 장소를 넓히면 폰에서 버벅이지 않는지 본다(public/walk/<id>.json 이 300KB 를 넘으면 나누기 고민).
- 기존 핵심 화면(답안지 · 통계 · 캘린더 등)은 건드리지 않는다.

## 끝내기 (매번)

1. `npm test` — `tests/town.test.ts`: 모든 장소 데이터가 있고, 시작 자리가 막히지 않았고, 30% 넘게 걸어 다닐 수 있는지.
2. `npm run build` — 디자인 규칙 통과.
3. `PORT=3123 npx next start &` 뒤 `node scripts/walk-shots.cjs <번호> [장소 이름…]` → `.preview/<번호>-*-평면.png` · `-2D.png` · `-3D.png`. 열어서 확인(건물이 길 · 물을 덮음, 글자 겹침, 캐릭터 안 보임, 3D 가 벽만 보임)하고 바뀐 장소 캡처를 사용자에게 보낸다. 서버는 그 프로세스만 끈다.
   로스터리 안을 바꿨으면 `node scripts/walk-inside.cjs <번호>`(들어가기 · 로스팅 · 커피 바 · 나가기 확인, `tests/interior.test.ts` = 모든 자리 앞까지 걸어감).
4. `CLAUDE.md` '캐릭터 산책' 줄과 아래 할 일 목록 갱신 → 커밋 → `claude/sweet-hawking-ll3ypp` 에 푸시(자동 배포) → `gh api repos/asdreg2915-dotcom/2028-kctc-team-momos/commits/<sha>/status` 로 배포 성공 확인.

## 할 일 목록 (위에서부터, 하면 [x])

- [x] 실물 데이터(Overture) 6곳 2D · 3D, 미니맵, 출처 표시
- [x] 건물 종류(브이월드 용도) · 평면 보기 · 2D/3D 종류별 모양(3D 창 무늬 · 첨탑 · 굴뚝 · 경사 지붕)
- [x] 영도 로스터리 안 들어가기(2D 실내: 생두 창고 → 로스팅 → 포장 → 커피 바, 탁자 · 원두 진열장)
- [x] 성기게 · 실제 가게 간판 · 2D = 정면 그림 하나로 · 3D 동물의 숲식(낮은 건물 · 휜 세상 · 높은 카메라) · 걷기/달리기 빠르게
- [x] 지도 리셋: 32m 바둑판 마을(가로 · 세로 길, 구획마다 정해진 건물 자리)
- [x] 빈 구획 화단(잔디 + 나무)
- [x] 2D: 테두리 없는 바닥 · 교차로 횡단보도 · 물가 난간과 물결 · 발밑 그림자 · 먼 건물 단순 실루엣 · '전체 지도' 버튼
- [x] 영도: 실제 해안선 · 다리, 건물 모양 번호(반복 막기), 모모스 영도 전용 그림, 이름 표시(기본 = 모모스 + 대표 장소, 확대 · 탭), 물양장 부두 띠 · 난간 (`scripts/walk-yeongdo.cjs` 캡처)
- [x] 온천장(사용자 요청: 블록 사이로 옮기는 느낌 → 걷는 길이 먼저): 찻길 옅게 + 양옆 보도 · 가게 앞 보도 · 쉼터를 보도 색 하나로 잇기, 만든 뒷골목은 옅게, 상가 거리(작은 점포 셋 붙임) · 쉼터(벤치 · 가로등), 실제 온천천 · 도시철도 1호선 선 · 온천장역, 모모스 온천장점 대나무 숲 그림, 시작 = 모모스 왼쪽 골목 어귀 + 가게 앞 가로수 · 벤치, 배경 선 옅게, 확대 · 전체 지도 아이콘 · 보기 메뉴 하나 (`scripts/walk-place.cjs <장소> <접두>` 캡처)
- [x] 영도 30초 산책(사용자 요청: 전체 맵을 다시 만들지 않고 처음 30초부터 — '모모스 앞 → 물가가 보임 → 물을 따라 더'): 2D 에서만 `lib/walk/stroll.ts` `STROLLS.yeongdo`(코스 route · 벤치 · 이름 · 시작 시선 peek0) → `strollTown`(물가 90단위 안 건물 · 나무 · 소품을 빼 물가 산책로를 열고, 모모스 둘레 70m · 대표 장소만 남기고 나머지는 두 구획 덩어리 일부만), `town/StrollGround`(실제 해안선 따라 넓은 산책로 + 부두 띠 · 계류 기둥 · 난간, 찻길은 옅은 띠만, 뒷골목 안 그림, 잔물결이 천천히 움직임 `.ripple`), 탭하면 `findPath`(A*)로 여유 있게(걷기 × 0.75) 걸어감 + 목적지 고리, 끌기는 보조, 카메라 `town/strollMove`(늦게 따라오고 걷는 쪽 · 멈추면 다음 코스 쪽을 미리 보여 줌), 해안이 꺾인 뒤 부산대교가 땅에 닿는 곳이 보이는 물가 벤치(연출용 소품, 이름 없음) 가까이 가면 '잠깐 앉기'(뒷모습으로 앉아 바다 · 다리 쪽을 봄, 움직이면 일어남). 시험 `tests/stroll.test.ts`, 캡처 `scripts/walk-stroll.cjs`(시작 · 물가 · 물 따라 · 벤치)
- [ ] **사용자 확인 뒤** 산책 코스를 다른 장소(온천장 = 온천천 둔치 길 등)에도 `STROLLS`로
- [ ] **사용자 확인 뒤** 나머지 장소(마린시티 · 도모헌 · 북항 · 온천천)도 `node scripts/osm-build.mjs <id>`로 새 방식 다시 만들기 + `LANDMARKS` 대표 장소(실제 장소 자료에 있는 이름만, 강은 `line`, 역은 `st`) + 동네 포인트 색. 지하철 · 철도는 실제 자료(Overture railway, 역은 places)에 있는 것만 — 지하 노선은 확대했을 때만 옅은 점선(아직 없음: 지금 자료는 지하 구간을 빼고 받음)
- [x] 영도 2D 를 납작한 랜드마크 지도로 다시(사용자 요청: 격자 · 반복 상점 걷어내고 바다 · 해안선 → 다리 → 랜드마크 넷 → 지하철 점선): `scripts/yeongdo-2d.mjs` → `public/walk/yeongdo-2d.json`(3D 는 `yeongdo.json` 그대로), 화면 `town/flat/*`(핀치 · +/− 확대 · 축소, 지도와 캐릭터 크기 따로, 발 자리 고정), 시험 `tests/stroll.test.ts`, 캡처 `scripts/walk-flat.cjs`
- [x] 영도 2D 컨셉 리셋 → 귀여운 2D MMORPG 풍(잔디 · 자갈길 · 모래사장 · 숲 · 3/4 시점 건물 · 머리 위 'Lv.n 이름' · 구역 이름 띠): `town/flat/RpgGround` · `Flora` · `Landmarks` · `rpgHud`, 장식 `scripts/yeongdo-decor.mjs`
- [x] 모든 장소 2D 를 MMORPG 풍으로(사용자 요청: 실제 지도와 맞추지 말고 도시 + 마을이 섞인 자연스러운 동네, 천 · 대교 · 부두 같은 자연 랜드마크만 지킴): 자연 `scripts/rpg-nature.mjs` + 동네 `scripts/rpg-city.mjs` → `node scripts/rpg-town.mjs`(영도 말고) · `node scripts/yeongdo-2d.mjs` → `public/walk/<id>-2d.json`, 건물 그림 `town/flat/CityBldg`, 축소 깨짐 막기(배율 칸 크기 층 `bucketOf`), 이동수단 걷기 · 달리기 · 자전거 · 킥보드(`lib/walk/ride.ts`, `town/Ride`), 시험 `tests/rpgTowns.test.ts`, 캡처 `scripts/walk-rpg.cjs`(장소마다 기본 · 최대 축소 · 자전거)
- [x] 2D 정리(사용자 요청: 조잡함 → 덕지덕지 붙인 느낌 없이): 다리는 물 위만 `town/flat/Bridge`(`spansOf` 조각 잇기 · 짧은 조각 버림), 건물 조각 `town/flat/bldgBits`(소품 최소), 건물 사이 골목 · 층수 상한 · 그림 상자 겹침 제거(`rpg-city.mjs` `artH`), 나무 구름 모양(`Flora`), 잔디 · 길 · 바다 무늬 잔잔하게
- [x] 게임식 조작(사용자 요청): 캐릭터를 누르면 이동수단 고리 `walk/WalkHud` `RideRing`, 마을 이름은 처음 들어설 때만 `PlaceTitle`, 문 = 바닥 문턱 `Portal` + 작은 이름표 `DoorTag`, 바리스타 = 머리 옆 표시 `NpcMark`(스테이지 `pins` · 3D `pin`), 걷기 버벅임 줄임(`scripts/walk-perf.cjs`로 점검)
- [x] 게임 상호작용 효과(사용자 요청: 여러 2D 온라인 게임 관례 참고): NPC 상태 표시(컵 · … · !), 문 · 장소 전환 원형 닫힘 `WalkFx` `Warp`, 받은 물건 알림 `ItemGet`, 누른 목적지 퍼짐 + 화살표 `DestRing`
- [x] MMORPG 동네 다듬기(2027-01-01): 집 옆 텃밭 + 앞 울타리 · 우물(`Props` `garden` · `fence` · `well`, 울타리 · 우물은 부딪힘 `town.ts` `SOLID`), 온천천 양쪽 둔치 흙길, 북항 · 온천천의 물가 산책 코스 + 벤치 — 모두 `scripts/rpg-extras.mjs`(코스는 `rpg-town.mjs` `SPEC.walk`). '골목 모퉁이 둥글게'는 나중에 정한 '삐뚤한 직선' 규칙과 어긋나 안 함. 온천장 둔치길은 위 '사용자 확인 뒤' 항목이라 남겨 둠
- [ ] 영도 2D: 사용자 첨부 실제 지도 · 시안 그림을 받으면 그림체 · 밀도 다시 맞추기(이번엔 글 설명만 받음), 모모스 영도점 실제 외관 사진으로 창고 비율 확인
- [ ] 모모스 매장별 전용 그림: 사진(공식 · 사용자 제공)으로 창 · 간판 · 입구 · 테라스 중 하나를 확인한 뒤에만(확인 전에는 임시 그림). 영도점(창고) · 온천장점(대나무 숲)은 글로만 확인 — 사진 확인 필요, 마린시티점은 아직 임시
- [ ] 2D: 상가 거리 입간판(글자 없이), 차양 색 더 섞기 (텃밭은 함, 모퉁이 둥글게는 직선 규칙과 어긋나 뺌)
- [ ] 3D: 땅에 잔디 · 보도 무늬(텍스처), 나무를 동글동글 크게, 캐릭터 그림자를 3D 원판으로
- [ ] 로스터리 안: 손님 · 바리스타 캐릭터, 커피 주문하기(컵을 들고 다님), 온천장점 · 마린시티점 안
- [ ] 3D: 모모스 간판 · 코랄 차양, 빌라 옥상 물탱크, 상가 1층 차양
- [ ] 3D: 캐릭터를 3D 안 그림(스프라이트)으로 넣어 건물 뒤로 가려지게, 카메라를 손가락으로 돌리기
- [ ] 영도: 범위를 서쪽 영도대교 · 깡깡이마을까지(hx 키우기), 바다에 배 더, 부두 크레인 소품
- [ ] 온천장: 북쪽 금강공원 · 허심청까지, 고가 도시철도(railway bridge)를 머리 위 다리로
- [ ] 마린시티: 동쪽 동백섬 · 더베이101 · 해운대 해수욕장까지, 백사장 파라솔
- [ ] 북항: 서쪽 부산역까지, 여객터미널 물결 지붕(이름으로 찾아 모양 바꾸기)
- [ ] 도모헌: 둘레 숲 넓히기, 정원 평상 · 연못 소품
- [ ] 온천천: 남쪽 수영강 합류까지 길게(hy 키우기), 징검다리 · 자전거길
- [ ] 공통: 차 · 버스가 실제 길을 따라 다님(SVG animateMotion · 3D 경로), 길 건널목
- [ ] 공통: 밤 모드(창 불빛), 날씨(비 · 눈)
- [ ] 공통: 지도 가장자리 표지판을 밟으면 이웃 장소로 이어지기

- [x] 로스터리: 데스(주문 · 호뜨 외 음료) · 라이스(호뜨) 두 사람, 과정별 추출 보기(브루잉 · 샷 · 라떼아트, 시간은 추출에 비례), 호뜨 메뉴, 사셰 파나마 5종, 탁자에서 마시면 줄어드는 음료, 낮은 커피 바 (2026-12-15)
- [x] 로스터리: 진열장 담당 보나스, 흰 철제 선반 진열장, 직원 소개 대사, 사셰는 다스(워크 재킷 · 트로피 · 엄지척), 메뉴 짧은 설명 (2026-12-15)
