"use client";

import { type ReactNode, useEffect, useState } from "react";
import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import { type Ride, RIDES, vehicleOf } from "@/lib/walk/ride";
import RideArt from "./town/Ride";

/** 누르는 것들이 아래 지도로 걷기 입력을 넘기지 않게 */
const stop = { onPointerDown: (e: React.PointerEvent) => e.stopPropagation() };
/** 지도 층 안에서 화면 크기를 늘 같게(부모가 --ls = 1 ÷ 배율) */
const fixed = (x: number, y: number) => ({ left: x, top: y, scale: "var(--ls, 1)" });

/** 캐릭터 + 탈것 작은 그림 */
function RideIcon({ look, ride }: { look: Look; ride: Ride }) {
  const vk = vehicleOf(ride);
  return (
    <span className="relative block size-10 overflow-visible" aria-hidden>
      <span className="absolute top-0 left-0 size-20 origin-top-left scale-50">
        {vk && <RideArt kind={vk} face={1} spin={false} />}
        <span className="absolute inset-0" style={{ transform: `translateY(${vk === "bike" ? -12 : vk ? -6 : 0}px)` }}>
          <Mascot look={look} className="size-20" />
        </span>
      </span>
    </span>
  );
}

/**
 * 캐릭터를 톡 누르면 머리 위로 펼쳐지는 이동수단 고리(게임의 퀵 메뉴처럼, 사용자 요청: 캐릭터를 눌러 바꾸기).
 * (x, y) = 캐릭터 발(지도 좌표), 단추 넷이 머리 위 부채꼴로. 걸으면 닫힘(부모가 처리), allowed 밖은 잠김
 */
export function RideRing({ x, y, look, value, allowed, onPick }: { x: number; y: number; look: Look; value: Ride; allowed: Ride[]; onPick: (r: Ride) => void }) {
  const n = RIDES.length;
  return (
    <div className="absolute size-0" style={fixed(x, y)} role="group" aria-label="이동수단 고르기">
      {RIDES.map((r, i) => {
        const a = ((-160 + (140 * i) / (n - 1)) * Math.PI) / 180;
        const ok = allowed.includes(r.key);
        const on = r.key === value;
        return (
          <button
            key={r.key}
            type="button"
            disabled={!ok}
            aria-pressed={on}
            aria-label={ok ? r.label : `${r.label}(밖에서만)`}
            className={`ring-pop pointer-events-auto absolute flex -translate-1/2 flex-col items-center gap-1 ${ok ? "" : "opacity-40"}`}
            style={{ left: Math.cos(a) * 86, top: -40 + Math.sin(a) * 74, animationDelay: `${i * 40}ms` }}
            {...stop}
            onClick={(e) => {
              e.stopPropagation();
              onPick(r.key);
            }}
          >
            <span className={`flex size-14 items-center justify-center rounded-full border-2 bg-surface ${on ? "border-accent" : "border-text/30"}`}>
              <RideIcon look={look} ride={r.key} />
            </span>
            <span className={`rounded-full px-2 text-cap font-bold whitespace-nowrap ${on ? "bg-accent text-on-accent" : "bg-text/70 text-surface"}`}>{r.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * 문 = 바닥에 빛나는 문턱(게임의 포털처럼, 지도와 같이 커지고 작아짐) + 화살표가 들어가는 쪽으로 솟음.
 * 가까이 오면 문턱 옆(실내) · 아래(가게 앞 길)에 작은 이름표(누르면 들어가기 · 나가기), tagX · tagY = 이름표만 다른 자리에(산책 2D 는 지붕 위 — 문 앞에 선 사람을 가리지 않게). dir = 화살표 방향(위 = 안으로, 아래 = 밖으로)
 */
export function Portal({ x, y, near, label, dir, tag = "side", tagX = x, tagY = y, onTap }: { x: number; y: number; near: boolean; label: string; dir: "up" | "down"; tag?: "side" | "below" | "above"; tagX?: number; tagY?: number; onTap: () => void }) {
  return (
    <>
      <svg className="pointer-events-none absolute overflow-visible" style={{ left: x - 70, top: y - 60 }} width={140} height={84} viewBox="-70 -60 140 84" aria-hidden>
        <ellipse rx={58} ry={17} fill="var(--butter)" opacity={near ? 0.55 : 0.3} className="portal-glow" />
        <ellipse rx={40} ry={11} fill="none" stroke="var(--porcelain)" strokeWidth={3} opacity={0.9} />
        {[0, 1, 2].map((i) => (
          <path key={i} className="portal-rise" style={{ animationDelay: `${i * 0.4}s` }} d={dir === "up" ? "M-14 -10l14 -12l14 12" : "M-14 -22l14 12l14 -12"} fill="none" stroke="var(--porcelain)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
      {near && (
        <div className="absolute size-0" style={fixed(tagX, tagY)}>
          <DoorTag at={tag} label={label} dir={dir} onTap={onTap} />
        </div>
      )}
    </>
  );
}

/** 문턱 위 작은 이름표 단추(밑변 가운데 = 부모 자리). 3D 에선 캐릭터 머리 위에 이것만 */
export function DoorTag({ label, dir, at = "above", onTap }: { label: string; dir: "up" | "down"; at?: "side" | "below" | "above"; onTap: () => void }) {
  // side = 문턱 오른쪽 옆, below = 문턱 바로 아래 길 위(문 · 캐릭터를 가리지 않게), above = 위 가운데(3D 머리 위)
  const pos = { side: "top-0 left-12 -translate-y-1/2", below: "top-5 left-0 -translate-x-1/2", above: "bottom-0 left-0 -translate-x-1/2" }[at];
  return (
    <button type="button" className={`fx-rise pointer-events-auto absolute flex h-11 items-center ${pos} gap-1 rounded-full bg-text/80 px-4 text-cap font-bold whitespace-nowrap text-surface`} {...stop} onClick={(e) => (e.stopPropagation(), onTap())}>
      <span aria-hidden>{dir === "up" ? "▲" : "▼"}</span>
      {label}
    </button>
  );
}

/**
 * NPC 머리 옆에 둥실 떠 있는 상태 표시(2D 온라인 게임들의 머리 위 표시 관례) + 발치 이름표.
 * state: talk = 말 걸 수 있음(누르면 대화창, 가까우면 둘레가 반짝) · wait = '…' 만드는 중 · ready = '!' 다 됐어요(가까이 오면 건네받음)
 */
/** note = 만드는 중일 때 '…' 아래에 지금 과정(샷 추출 중 · 라떼아트 중 …) */
export function NpcMark({ x, y, tagY, name, icon, near, label, note, state = "talk", onTap }: { x: number; y: number; tagY: number; name: string; icon: ReactNode; near: boolean; label: string; note?: string; state?: "talk" | "wait" | "ready"; onTap?: () => void }) {
  const badge = "relative flex size-9 items-center justify-center rounded-full border-2 border-text bg-[var(--butter)] text-text";
  return (
    <>
      <div className="absolute size-0" style={fixed(x, tagY)}>
        <span className={`absolute top-0 left-0 -translate-x-1/2 rounded-mark px-2 text-cap font-bold whitespace-nowrap transition-colors ${near ? "bg-[var(--butter)] text-text" : "bg-text/70 text-[var(--butter)]"}`}>{name}</span>
      </div>
      <div className="absolute size-0 transition-[left] duration-700 ease-in-out" style={fixed(x, y)}>
        {state === "wait" ? (
          <span className="absolute -top-5 -left-7 flex h-9 w-14 items-center justify-center gap-1 rounded-full border-2 border-text bg-surface" role="img" aria-label={`${name}: ${note ?? "만드는 중"}`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="npc-dot size-2 rounded-full bg-text" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
            {note && <span key={note} className="fx-rise absolute top-10 rounded-mark bg-text px-2 text-cap font-bold whitespace-nowrap text-[var(--butter)]">{note}</span>}
          </span>
        ) : state === "ready" ? (
          <button type="button" className="prompt-bob pointer-events-auto absolute -top-6 -left-6 flex size-12 items-center justify-center" aria-label={`${name}: 다 됐어요. ${label}`} {...stop} onClick={(e) => (e.stopPropagation(), onTap?.())}>
            <span className="mark-ping absolute size-10 rounded-full bg-[var(--butter)]" aria-hidden />
            <span className={`npc-bang ${badge} text-lead font-bold`}>!</span>
            {near && <span className="absolute top-12 rounded-mark bg-text px-2 text-cap font-bold whitespace-nowrap text-[var(--butter)]">{label}</span>}
          </button>
        ) : (
          onTap && (
            <button type="button" aria-label={label} className="prompt-bob pointer-events-auto absolute -top-6 -left-6 flex size-12 items-center justify-center" {...stop} onClick={(e) => (e.stopPropagation(), onTap())}>
              {near && <span className="mark-ping absolute size-10 rounded-full bg-[var(--butter)]" aria-hidden />}
              <span className={badge}>{icon}</span>
            </button>
          )
        )}
      </div>
    </>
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
