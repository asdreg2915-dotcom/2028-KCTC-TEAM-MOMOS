"use client";

import { type ReactNode, useEffect, useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import { type Ride, RIDES, RIDE_SPEED, vehicleOf } from "@/lib/walk/ride";
import RideArt from "./town/Ride";

/** 누르는 것들이 아래 지도로 걷기 입력을 넘기지 않게 */
const stop = { onPointerDown: (e: React.PointerEvent) => e.stopPropagation(), onClick: (e: React.MouseEvent) => e.stopPropagation() };

/** 캐릭터 + 탈것 작은 그림(아이템 칸 · 아이템 카드 공용) */
function RideIcon({ look, ride, className }: { look: Look; ride: Ride; className: string }) {
  const vk = vehicleOf(ride);
  return (
    <span className={`relative block ${className}`} aria-hidden>
      <span className="absolute inset-0 origin-top-left" style={{ scale: "var(--ri)" }}>
        {vk && <RideArt kind={vk} face={1} spin={false} />}
        <span className="absolute inset-0" style={{ transform: `translateY(${vk === "bike" ? -12 : vk ? -6 : 0}px)` }}>
          <Mascot look={look} className="size-20" />
        </span>
      </span>
    </span>
  );
}

/** 빠르기 칸(걷기 1 · 달리기 2 · 킥보드 3 · 자전거 4) */
const stars = (r: Ride) => [...Object.values(RIDE_SPEED)].sort((a, b) => a - b).indexOf(RIDE_SPEED[r]) + 1;

/**
 * 이동수단 = 게임의 아이템 고르기(사용자 요청: 아래 줄 대신 아이템 선택하듯이): 지도 왼쪽 아래 아이템 칸(지금 탄 것) →
 * 누르면 가방이 열려 아이템 카드(그림 · 이름 · 빠르기 칸) 중 하나를 '장착'. allowed 밖(실내 · 3D 의 자전거 · 킥보드)은 잠금 표시
 */
export function RideSlot({ look, value, allowed, onPick }: { look: Look; value: Ride; allowed: Ride[]; onPick: (r: Ride) => void }) {
  const [open, setOpen] = useState(false);
  const now = RIDES.find((r) => r.key === value) ?? RIDES[0];
  return (
    <div className="absolute bottom-3 left-3 z-20 flex flex-col items-start gap-2" {...stop}>
      {open && (
        <div className="fx-rise flex flex-col gap-2 rounded-card border-2 border-text bg-surface p-3" role="dialog" aria-label="이동수단 고르기">
          <p className="text-cap font-bold text-sub">이동수단</p>
          <div className="grid grid-cols-4 gap-2">
            {RIDES.map((r) => {
              const ok = allowed.includes(r.key);
              const on = r.key === value;
              return (
                <button key={r.key} type="button" disabled={!ok} aria-pressed={on} className={`flex w-18 flex-col items-center gap-1 rounded-btn border-2 p-1 pb-2 ${on ? "border-accent bg-raised" : "border-line bg-surface"} ${ok ? "" : "opacity-40"}`} onClick={() => { onPick(r.key); setOpen(false); }}>
                  <span className="relative">
                    <RideIcon look={look} ride={r.key} className="size-14 [--ri:0.7]" />
                    {on && <span className="absolute -top-1 -right-1 rounded-full bg-accent px-1 text-cap font-bold text-on-accent">✓</span>}
                  </span>
                  <span className="text-cap font-bold whitespace-nowrap">{r.label}</span>
                  <span className="flex gap-0.5" aria-label={`빠르기 ${stars(r.key)}`}>
                    {[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 w-2 rounded-full ${i <= stars(r.key) ? "bg-accent" : "bg-line"}`} />)}
                  </span>
                  {!ok && <span className="text-cap text-sub">밖에서</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <button type="button" className="relative flex size-16 items-center justify-center rounded-card border-2 border-text bg-surface/90" aria-label={`이동수단: ${now.label}. 눌러서 바꾸기`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <RideIcon look={look} ride={value} className="size-12 [--ri:0.6]" />
        <span className="absolute -bottom-2 rounded-full bg-text px-2 text-cap font-bold whitespace-nowrap text-surface">{now.label}</span>
      </button>
    </div>
  );
}

/**
 * 지도 위 그 자리(문 · 카운터 · NPC 앞)에 떠 있는 말풍선 버튼(게임의 상호작용 알림). 지도 층 안에 넣으면 x · y = 지도 좌표,
 * 크기는 화면에서 늘 같음(부모가 --ls = 1 ÷ 배율). 말풍선 꼬리가 가리키는 곳 = (x, y)
 */
export function WorldPrompt({ x, y, label, icon, onTap }: { x: number; y: number; label: string; icon: ReactNode; onTap: () => void }) {
  return (
    <div className="absolute size-0" style={{ left: x, top: y, scale: "var(--ls, 1)" }}>
      <div className="absolute bottom-0 left-0 -translate-x-1/2">
        <div className="prompt-bob flex flex-col items-center">
          <button type="button" className="fx-rise pointer-events-auto flex h-12 items-center gap-2 rounded-full border-2 border-text bg-surface pr-4 pl-1 text-body font-bold whitespace-nowrap text-text" {...stop} onClick={(e) => { e.stopPropagation(); onTap(); }}>
            <span className="flex size-9 items-center justify-center rounded-full bg-accent text-body text-on-accent" aria-hidden>{icon}</span>
            {label}
          </button>
          <span className="-mt-2 size-3 rotate-45 border-r-2 border-b-2 border-text bg-surface" aria-hidden />
          <span className="h-2" />
        </div>
      </div>
    </div>
  );
}

/**
 * 마을 이름(게임에서 새 지역에 처음 들어설 때처럼): 장소에 들어오거나 가게 안 · 밖을 오갈 때 한 번만 떠올랐다 사라짐.
 * 걷는 동안 다시 뜨지 않음(사용자 요청: 가운데 위에 계속 뜨던 것 대신). 다시 보이려면 key 를 바꿈
 */
export function PlaceTitle({ region, title }: { region: string; title: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setOn(false), 3600);
    return () => clearTimeout(id);
  }, []);
  if (!on) return null;
  return (
    <div className="place-title pointer-events-none absolute inset-x-0 top-1/4 flex flex-col items-center gap-1" role="status">
      <span className="flex items-center gap-2 text-cap font-bold text-surface">
        <span className="h-0.5 w-8 rounded-full bg-surface" />
        {region}
        <span className="h-0.5 w-8 rounded-full bg-surface" />
      </span>
      <span className="rounded-full bg-text/75 px-6 py-1 text-title font-bold whitespace-nowrap text-surface">{title}</span>
    </div>
  );
}
