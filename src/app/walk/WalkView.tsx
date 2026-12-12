"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Segmented from "@/components/Segmented";
import TopBar from "@/components/TopBar";
import { choice, primaryBtn, shellPlain } from "@/components/ui";
import { useStreetWalk, type WalkStatus } from "@/components/walk/useStreetWalk";
import Stage from "@/components/walk/Stage";
import TownStage2D from "@/components/walk/town/TownStage2D";
import TownStage3D from "@/components/walk/town/TownStage3D";
import { DEFAULT_LOOK } from "@/lib/shelf/look.ts";
import { loadLook } from "@/lib/shelf/store";
import { activeProfile, useDb } from "@/lib/store";
import { type Pace, WALK_PLACES } from "@/lib/walk/places";
import { DOOR, ROASTERY, ROASTERY_TOWN, ROOM_H } from "@/lib/walk/interior";
import { bbox, loadTown, type Town } from "@/lib/walk/town";

/** 안으로 들어갈 수 있는 가게(지금은 영도 로스터리) */
const ENTER: Record<string, string> = { yeongdo: "로스터리 안으로 들어가기" };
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

type Mode = "flat" | "2d" | "3d" | "photo";
const MODES: { key: Mode; label: string }[] = [
  { key: "flat", label: "평면" },
  { key: "2d", label: "2D" },
  { key: "3d", label: "3D" },
  { key: "photo", label: "로드뷰" },
];

const SPEEDS: { key: "walk" | "run"; label: string }[] = [
  { key: "walk", label: "걷기" },
  { key: "run", label: "달리기" },
];

/**
 * 캐릭터 산책(모모스커피 근처 · 도모헌 · 북항 · 온천천).
 * 평면(정면 그림 건물) · 2D(비스듬) · 3D 지도 = 브이월드 · OpenStreetMap · Overture 실물 데이터(건물 · 길 · 물 · 공원)를 우리 그림으로 다시 짠 동네를 끌어서 걸어 다님.
 * '로드뷰' = 카카오 로드뷰 사진 속을 걷기(띄우기만, 저장 · 공유 안 함 — 카카오 데이터는 지도 만들기에 쓰지 않음)
 */
export default function WalkView() {
  const db = useDb();
  const me = db ? activeProfile(db) : null;
  const [placeId, setPlaceId] = useState(WALK_PLACES[0].id);
  const [pace, setPace] = useState<Pace>("stop");
  const [mode, setMode] = useState<Mode>("flat");
  const [town, setTown] = useState<Town | null>(null);
  const [speed, setSpeed] = useState<"walk" | "run">("walk");
  const [meters, setMeters] = useState(0);
  const [inside, setInside] = useState(false);
  const [near, setNear] = useState(false);
  const place = WALK_PLACES.find((p) => p.id === placeId) ?? WALK_PLACES[0];
  const view = useRef<HTMLDivElement>(null);
  const { status, steps, hops, detail, turn } = useStreetWalk(view, place, mode === "photo" ? pace : "stop", mode === "photo");
  const look = me ? loadLook(me.id) : DEFAULT_LOOK;

  /** 가게 건물(모모스) 앞마당(둘레 55m) 안이면 '들어가기' — 시작 자리가 가게 앞 트인 곳이라 거기서부터 보이게 */
  const door = useMemo(() => {
    const b = ENTER[place.id] && town?.id === place.id ? town.bldgs.find((x) => x.k === "momos") : undefined;
    return b ? { box: bbox(b.p), near: 55 * (town?.upm ?? 6) } : undefined;
  }, [town, place.id]);

  const go = (into: boolean) => {
    setInside(into);
    setNear(false);
  };

  useEffect(() => {
    let live = true;
    loadTown(place.id).then((t) => live && setTown(t), () => live && setTown(null));
    return () => {
      live = false;
    };
  }, [place.id]);

  /** 위 머리띠: 장소 고르기 + 지금 장소 · 걸은 거리 (게임 화면 위 표시처럼) */
  const top = (m: number) => (
        <div className="absolute inset-x-0 top-0 flex flex-col gap-2 p-3" onPointerDown={(e) => e.stopPropagation()}>
          <div className="-mx-3 flex gap-2 overflow-x-auto px-3" role="group" aria-label="장소">
            {WALK_PLACES.map((p) => (
              <button key={p.id} type="button" className={`${choice(p.id === placeId)} ${p.id === placeId ? "" : "bg-surface/85"}`} aria-pressed={p.id === placeId} onClick={() => { setPlaceId(p.id); setMeters(0); go(false); }}>
                {p.name}
              </button>
            ))}
          </div>
          <div className="pointer-events-none flex items-center justify-between gap-2 self-stretch rounded-full bg-surface/85 px-4 py-2">
            <span className="min-w-0 truncate text-cap font-semibold">{inside ? "모모스커피 로스터리 & 커피바 안" : place.sub}</span>
            <span className="num text-body whitespace-nowrap">{m}m</span>
          </div>
          {mode === "photo" && status !== "ready" && (
            <div className="flex flex-col gap-1 rounded-card bg-surface/90 p-3 text-center">
              <p className="text-cap text-sub">{NOTE[status]}</p>
              {detail && <p className="text-cap font-semibold text-text">{detail}</p>}
            </div>
          )}
        </div>
  );

  /** 입구 앞에서만 뜨는 들어가기 · 나가기 */
  const doorBtn = (label: string, on: () => void) => (
    <div className="absolute inset-x-0 top-28 flex justify-center px-4" onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className={`${primaryBtn} fx-rise`} onClick={on}>
        {label}
      </button>
    </div>
  );

  return (
    <main className={`${shellPlain} h-dvh`}>
      <TopBar back="/shelf" title="캐릭터 산책" />

      {mode === "photo" ? (
        <Stage view={view} look={look} pace={pace} hops={hops} ready={status === "ready"} turn={turn}>
          {top(steps)}
        </Stage>
      ) : town?.id !== place.id ? (
        <section className="relative min-h-96 flex-1 overflow-hidden rounded-card bg-raised">{top(0)}</section>
      ) : inside ? (
        <TownStage2D key="inside" town={ROASTERY_TOWN} look={look} run={speed === "run"} interior={ROASTERY} zoom={0.85} door={EXIT_DOOR} onNear={setNear} onMeters={setMeters}>
          {top(meters)}
          {near && doorBtn("밖으로 나가기", () => go(false))}
        </TownStage2D>
      ) : mode !== "3d" ? (
        <TownStage2D key={`${place.id}-${mode}`} town={town} look={look} run={speed === "run"} flat={mode === "flat"} door={door} onNear={setNear} onMeters={setMeters}>
          {top(meters)}
          {near && doorBtn(ENTER[place.id], () => go(true))}
        </TownStage2D>
      ) : (
        <TownStage3D key={place.id} town={town} look={look} run={speed === "run"} door={door} onNear={setNear} onMeters={setMeters}>
          {top(meters)}
          {near && doorBtn(ENTER[place.id], () => go(true))}
        </TownStage3D>
      )}

      <Segmented label="보기" items={MODES} value={mode} onChange={setMode} />
      {mode === "photo" ? <Segmented label="속도" items={PACES} value={pace} onChange={setPace} strong /> : <Segmented label="속도" items={SPEEDS} value={speed} onChange={setSpeed} strong />}
    </main>
  );
}
