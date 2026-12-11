"use client";

import { useRef, useState } from "react";
import Segmented from "@/components/Segmented";
import TopBar from "@/components/TopBar";
import { choice, shellPlain } from "@/components/ui";
import { useStreetWalk, type WalkStatus } from "@/components/walk/useStreetWalk";
import Stage from "@/components/walk/Stage";
import { DEFAULT_LOOK } from "@/lib/shelf/look.ts";
import { loadLook } from "@/lib/shelf/store";
import { activeProfile, useDb } from "@/lib/store";
import { type Pace, WALK_PLACES } from "@/lib/walk/places";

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

/** 캐릭터 산책: 내 캐릭터가 부산 카카오 로드뷰 속을 걷는 화면(모모스커피 근처 · 도모헌 · 북항 · 온천천) 위를 내 캐릭터가 걷거나 달린다 */
export default function WalkView() {
  const db = useDb();
  const me = db ? activeProfile(db) : null;
  const [placeId, setPlaceId] = useState(WALK_PLACES[0].id);
  const [pace, setPace] = useState<Pace>("stop");
  const place = WALK_PLACES.find((p) => p.id === placeId) ?? WALK_PLACES[0];
  const view = useRef<HTMLDivElement>(null);
  const { status, steps, hops, detail, turn } = useStreetWalk(view, place, pace);
  const look = me ? loadLook(me.id) : DEFAULT_LOOK;

  return (
    <main className={`${shellPlain} h-dvh`}>
      <TopBar back="/shelf" title="캐릭터 산책" />

      <Stage view={view} look={look} pace={pace} hops={hops} ready={status === "ready"} turn={turn}>
        {/* 위 머리띠: 장소 고르기 + 지금 장소 · 걸은 거리 (게임 화면 위 표시처럼) */}
        <div className="absolute inset-x-0 top-0 flex flex-col gap-2 p-3" onPointerDown={(e) => e.stopPropagation()}>
          <div className="-mx-3 flex gap-2 overflow-x-auto px-3" role="group" aria-label="장소">
            {WALK_PLACES.map((p) => (
              <button key={p.id} type="button" className={`${choice(p.id === placeId)} ${p.id === placeId ? "" : "bg-surface/85"}`} aria-pressed={p.id === placeId} onClick={() => setPlaceId(p.id)}>
                {p.name}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 self-stretch rounded-full bg-surface/85 px-4 py-2">
            <span className="min-w-0 truncate text-cap font-semibold">{place.sub}</span>
            <span className="num text-body whitespace-nowrap">{steps}m</span>
          </div>
          {status !== "ready" && (
            <div className="flex flex-col gap-1 rounded-card bg-surface/90 p-3 text-center">
              <p className="text-cap text-sub">{NOTE[status]}</p>
              {detail && <p className="text-cap font-semibold text-text">{detail}</p>}
            </div>
          )}
        </div>
      </Stage>

      <Segmented label="속도" items={PACES} value={pace} onChange={setPace} strong />
    </main>
  );
}
