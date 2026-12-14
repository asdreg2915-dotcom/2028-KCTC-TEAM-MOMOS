"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import Segmented from "@/components/Segmented";
import Icon from "@/components/Icon";
import TopBar from "@/components/TopBar";
import { choice, shellPlain } from "@/components/ui";
import { useStreetWalk, type WalkStatus } from "@/components/walk/useStreetWalk";
import Stage from "@/components/walk/Stage";
import TownStage2D from "@/components/walk/town/TownStage2D";
import TownStage3D from "@/components/walk/town/TownStage3D";
import FlatStage2D from "@/components/walk/town/flat/FlatStage2D";
import { credit } from "@/components/walk/town/TownGround";
import { DEFAULT_LOOK } from "@/lib/shelf/look.ts";
import { finishedCount, levelOf } from "@/lib/progress";
import { loadLook } from "@/lib/shelf/store";
import { activeProfile, useDb } from "@/lib/store";
import { type Pace, WALK_PLACES } from "@/lib/walk/places";
import { BAR, BAR_ZONE, DOOR, ROASTERY, ROASTERY_TOWN, ROOM_H } from "@/lib/walk/interior";
import { CafeCtx } from "@/components/walk/interior/cafe";
import OrderSheet from "@/components/walk/interior/OrderSheet";
import { useCafe } from "@/components/walk/interior/useCafe";
import { bbox, loadTown, type Town } from "@/lib/walk/town";
import { type Ride, RIDES } from "@/lib/walk/ride";
import { PlaceTitle, RideSlot, WorldPrompt } from "@/components/walk/WalkHud";
import { artHeight } from "@/components/walk/town/flat/Landmarks";

/** 안으로 들어갈 수 있는 가게(지금은 영도 로스터리) */
const ENTER: Record<string, string> = { yeongdo: "로스터리 들어가기" };
/** 2D 전용 지도(귀여운 MMORPG 풍, 자연 랜드마크만 실제 · 동네는 만들어 넣음), 3D 는 예전 지도 그대로 */
const MAP_2D: Record<string, string> = Object.fromEntries(WALK_PLACES.map((p) => [p.id, `${p.id}-2d`]));
const EXIT_DOOR = { box: [DOOR[0], ROOM_H - 170, DOOR[1], ROOM_H] as [number, number, number, number], near: 40 };

const NOTE: Record<Exclude<WalkStatus, "ready">, string> = {
  loading: "로드뷰를 불러오는 중…",
  none: "이 근처에는 로드뷰가 없어요. 다른 장소를 골라 주세요.",
  nokey: "카카오맵 열쇠를 못 찾았어요. Vercel 환경변수 NEXT_PUBLIC_KAKAO_JS_KEY(Production 체크) 확인 후 다시 배포해 주세요.",
  error: "카카오맵을 불러오지 못했어요. 열쇠 · 사이트 도메인 등록 · 인터넷을 확인해 주세요.",
};

const PACES: { key: Pace; label: string }[] = [
  { key: "stop", label: "멈춤" },
  { key: "walk", label: "걷기" },
  { key: "run", label: "달리기" },
];

type Mode = "2d" | "3d" | "photo";
const MODES: { key: Mode; label: string }[] = [
  { key: "2d", label: "2D" },
  { key: "3d", label: "3D" },
  { key: "photo", label: "로드뷰" },
];


/**
 * 캐릭터 산책(모모스커피 근처 · 도모헌 · 북항 · 온천천).
 * 2D(정면 그림 건물) · 3D(동물의 숲처럼 휜 세상) 지도 = 브이월드 · OpenStreetMap · Overture 실물 데이터(건물 · 길 · 물 · 공원)를 우리 그림으로 다시 짠 동네를 끌어서 걸어 다님.
 * '로드뷰' = 카카오 로드뷰 사진 속을 걷기(띄우기만, 저장 · 공유 안 함 — 카카오 데이터는 지도 만들기에 쓰지 않음)
 */
export default function WalkView() {
  const db = useDb();
  const me = db ? activeProfile(db) : null;
  const [placeId, setPlaceId] = useState(WALK_PLACES[0].id);
  const [pace, setPace] = useState<Pace>("stop");
  const [mode, setMode] = useState<Mode>("2d");
  const [town, setTown] = useState<Town | null>(null);
  const [town2d, setTown2d] = useState<Town | null>(null);
  const [speed, setSpeed] = useState<Ride>("walk");
  const [meters, setMeters] = useState(0);
  const [inside, setInside] = useState(false);
  const [near, setNear] = useState(false);
  const [pick, setPick] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [atBar, setAtBar] = useState(false);
  const [menu, setMenu] = useState(false);
  const { cafe, held, served, order, busy } = useCafe(inside && atBar);
  const place = WALK_PLACES.find((p) => p.id === placeId) ?? WALK_PLACES[0];
  const view = useRef<HTMLDivElement>(null);
  const { status, steps, hops, detail, turn } = useStreetWalk(view, place, mode === "photo" ? pace : "stop", mode === "photo");
  const own = me ? loadLook(me.id) : DEFAULT_LOOK;
  /** 커피 바에서 받은 음료를 손에 들고 다님 */
  const look = held ? { ...own, hold: held.cup } : own;
  const level = db && me ? levelOf(finishedCount(db.sessions, me.id)).level : 1;

  /** 가게 건물(모모스) 앞마당(둘레 55m) 안이면 '들어가기' — 시작 자리가 가게 앞 트인 곳이라 거기서부터 보이게 */
  const doorOf = (t: Town | null) => {
    const b = ENTER[place.id] && t?.id === place.id ? t.bldgs.find((x) => x.k === "momos") : undefined;
    return b && t ? { box: bbox(b.p), near: 55 * t.upm } : undefined;
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- doorOf 는 place.id 만 봄
  const door = useMemo(() => doorOf(town), [town, place.id]);
  const flat = MAP_2D[place.id] && town2d?.id === place.id ? town2d : null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const flatDoor = useMemo(() => doorOf(flat), [flat, place.id]);

  const go = (into: boolean) => {
    setInside(into);
    setNear(false);
    setAtBar(false);
    setMenu(false);
  };

  useEffect(() => {
    let live = true;
    loadTown(place.id).then((t) => live && setTown(t), () => live && setTown(null));
    if (MAP_2D[place.id]) loadTown(MAP_2D[place.id]).then((t) => live && setTown2d(t), () => live && setTown2d(null));
    return () => {
      live = false;
    };
  }, [place.id]);

  /**
   * 위 한 줄(시야를 가리지 않게, 사용자 요청: 조작보다 풍경이 먼저): 왼쪽 = 지금 장소(누르면 고르기 목록) ·
   * 보기 메뉴 하나(2D · 3D · 로드뷰를 모음), 오른쪽 = 걸은 거리 작게
   */
  const top = (m: number) => (
    <div className="absolute inset-x-0 top-0 flex flex-col items-start gap-2 p-3" onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" className="flex h-11 min-w-0 items-center gap-1 rounded-full bg-surface/90 px-4 text-cap font-semibold" aria-label={`장소 고르기: ${place.name}`} aria-expanded={pick} onClick={() => { setPick(!pick); setViewOpen(false); }}>
            <span className="truncate">{inside ? "모모스 로스터리 안" : place.name}</span>
            <span aria-hidden>{pick ? "▴" : "▾"}</span>
          </button>
          <button type="button" className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-surface/80 px-3 text-cap font-semibold text-sub whitespace-nowrap" aria-label={`보기 고르기: ${MODES.find((x) => x.key === mode)?.label}`} aria-expanded={viewOpen} onClick={() => { setViewOpen(!viewOpen); setPick(false); }}>
            <Icon name="layers" className="size-4" />
            {MODES.find((x) => x.key === mode)?.label}
          </button>
        </div>
        <span className="num pointer-events-none rounded-full bg-surface/70 px-2 py-0.5 text-cap whitespace-nowrap text-sub">이동 {m < 1000 ? `${m}m` : `${(m / 1000).toFixed(2)}km`}</span>
      </div>
      {viewOpen && (
        <div className="flex flex-wrap gap-2 rounded-card bg-surface/95 p-2" role="group" aria-label="보기">
          {MODES.map((x) => (
            <button key={x.key} type="button" className={choice(x.key === mode)} aria-pressed={x.key === mode} onClick={() => { setMode(x.key); setViewOpen(false); }}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      {pick && (
        <div className="flex flex-wrap gap-2 rounded-card bg-surface/95 p-2" role="group" aria-label="장소">
          {WALK_PLACES.map((p) => (
            <button key={p.id} type="button" className={choice(p.id === placeId)} aria-pressed={p.id === placeId} onClick={() => { setPlaceId(p.id); setMeters(0); go(false); setPick(false); }}>
              {p.name}
            </button>
          ))}
        </div>
      )}
      {mode === "photo" && status !== "ready" && (
        <div className="flex flex-col gap-1 self-stretch rounded-card bg-surface/90 p-3 text-center">
          <p className="text-cap text-sub">{NOTE[status]}</p>
          {detail && <p className="text-cap font-semibold text-text">{detail}</p>}
        </div>
      )}
    </div>
  );

  /** 문 · 카운터 앞에서만 그 자리 위에 뜨는 말풍선(목록이 열려 있으면 숨김) */
  const prompt = (show: boolean, at: [number, number], label: string, icon: "door" | "cup", on: () => void) =>
    show && !pick && !viewOpen ? <WorldPrompt x={at[0]} y={at[1]} label={label} icon={<Icon name={icon} className="size-5" />} onTap={on} /> : null;
  /** 가게 문 앞(건물 앞벽 아래쪽 가운데) */
  const doorAt = (t: Town | null): [number, number] => {
    const b = t?.bldgs.find((x) => x.k === "momos");
    if (!b) return [0, 0];
    const [x0, , x1, base] = bbox(b.p);
    return [(x0 + x1) / 2, base - Math.min(60, artHeight(b) * 0.3)];
  };
  const allowed = inside || mode === "3d" ? RIDES.slice(0, 2).map((r) => r.key) : RIDES.map((r) => r.key);
  const ride = allowed.includes(speed) ? speed : speed === "walk" ? "walk" : "run";
  const slot = <RideSlot look={look} value={ride} allowed={allowed} onPick={setSpeed} />;
  const momosName = (flat ?? town)?.bldgs.find((b) => b.k === "momos")?.n;
  const title = mode !== "photo" && town?.id === place.id && (
    <PlaceTitle key={`${place.id}-${inside}`} region={inside ? "영도" : ((flat ?? town)?.region ?? place.name)} title={inside ? "모모스 로스터리 안" : (momosName ?? place.name)} />
  );

  return (
    <main className={`${shellPlain} h-dvh`} style={{ "--drink": held?.color } as CSSProperties}>
      <TopBar back="/shelf" title="캐릭터 산책" />

      {mode === "photo" ? (
        <Stage view={view} look={look} pace={pace} hops={hops} ready={status === "ready"} turn={turn}>
          {top(steps)}
        </Stage>
      ) : town?.id !== place.id ? (
        <section className="relative min-h-96 flex-1 overflow-hidden rounded-card bg-raised">{top(0)}</section>
      ) : inside ? (
        <CafeCtx.Provider value={cafe}>
          <TownStage2D key="inside" town={ROASTERY_TOWN} look={look} run={ride === "run"} interior={ROASTERY} zoom={0.85} door={[EXIT_DOOR, BAR_ZONE]} face={served} pins={<>{prompt(near, [(DOOR[0] + DOOR[1]) / 2, ROOM_H - 150], "밖으로 나가기", "door", () => go(false))}{prompt(atBar && !busy && !menu, [BAR.x + 110, BAR.y + 20], held ? "한 잔 더 주문하기" : "주문하기", "cup", () => setMenu(true))}</>} onNear={(n, i) => { setNear(n && i === 0); setAtBar(n && i === 1); if (!(n && i === 1)) setMenu(false); }} onMeters={setMeters}>
            {top(meters)}
            {title}
            {slot}
            {menu && <OrderSheet onPick={(d) => { order(d); setMenu(false); }} onClose={() => setMenu(false)} />}
          </TownStage2D>
        </CafeCtx.Provider>
      ) : mode !== "3d" && flat ? (
        <FlatStage2D key={`flat-${place.id}`} town={flat} look={look} name={me?.name ?? "나"} level={level} ride={ride} door={flatDoor} onNear={setNear} onMeters={setMeters} pins={prompt(near, doorAt(flat), ENTER[place.id], "door", () => go(true))}>
          {top(meters)}
          {title}
          {slot}
        </FlatStage2D>
      ) : mode !== "3d" ? (
        <TownStage2D key={place.id} town={town} look={look} run={ride !== "walk"} door={door} onNear={setNear} onMeters={setMeters} pins={prompt(near, doorAt(town), ENTER[place.id], "door", () => go(true))}>
          {top(meters)}
          {title}
          {slot}
        </TownStage2D>
      ) : (
        <TownStage3D key={place.id} town={town} look={look} run={ride !== "walk"} door={door} onNear={setNear} onMeters={setMeters} pin={prompt(near, [0, 0], ENTER[place.id], "door", () => go(true))}>
          {top(meters)}
          {title}
          {slot}
        </TownStage3D>
      )}

      {mode !== "photo" && town?.src && !inside && <p className="text-cap text-sub">{credit((mode === "2d" && flat ? flat : town).src)}</p>}
      {mode === "photo" && <Segmented label="속도" items={PACES} value={pace} onChange={setPace} strong />}
    </main>
  );
}
