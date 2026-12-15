"use client";

import { type CSSProperties, useContext } from "react";
import Mascot from "@/components/shelf/Mascot";
import { Brittle } from "@/components/shelf/MascotStaff";
import type { Look } from "@/lib/shelf/look.ts";
import { STEP_LABEL, type Step } from "@/lib/walk/cafeMenu";
import { CafeCtx, type CafeState } from "./cafe";

/**
 * 로스터리 NPC: 플레이어와 같은 원두 캐릭터, 아이보리 유니폼.
 * 데스 = 커피 바 왼쪽 주문 자리에서 주문을 받고 호뜨 말고 다른 음료를 만듦(아이보리 모자 + 알이 작은 동그란 까만 안경),
 * 라이스 = 호뜨 담당(사용자 요청: 호뜨 주문이 들어오면 라이스가 만듦, 머리 반다나 + 귀걸이), 평소엔 커피 바 오른쪽 끝에서 대기.
 * 만드는 사람은 과정(drink.steps)마다 그라인더 · 머신 · 드리퍼 · 작업대로 옮겨 가며 추출 · 라떼아트를 보여 주고, 다 되면 건네는 자리에서 잔을 들고 기다림.
 * 보나스 = 원두 진열장 담당(곱슬머리): 진열장 옆에 서 있고, 진열장을 열면 원두를 하나씩 소개(사셰 파나마는 다스가 나와서).
 * 로스터 = 유리 로스팅실에서 드럼 ↔ 냉각판을 오가며 생산. (머리 옆 표시는 WalkHud NpcMark)
 */
export const STAFF: Look = { body: "light", hat: "cap-ivory", hair: null, glasses: null, neck: null, outfit: "uniform-ivory", hold: null };
export const DES: Look = { ...STAFF, glasses: "tiny" };
const RICE: Look = { ...STAFF, body: "medium", hat: "bandana-head", hair: "earrings" };
/** 보나스 = 원두 진열장 담당(곱슬머리, 모자 없음) */
export const BONAS: Look = { ...STAFF, body: "light", hat: null, hair: "curly" };
/** 다스 = 사셰 파나마 소개 담당(데스와 다른 사람): 하늘색 워크 재킷 차림으로 한 손엔 주전자 트로피, 한 손은 엄지척(사용자가 보낸 사진) */
export const DAS: Look = { ...STAFF, body: "dark", hat: null, outfit: "jacket-sky", hold: "trophy" };
const ROASTER: Look = { ...STAFF, body: "dark", hold: "spoon" };

/** 발 = (x, y), 키 size. motion = 대기실과 같은 제자리 움직임 클래스 */
function Npc({ x, y, look, motion, size = 84 }: { x: number; y: number; look: Look; motion: string; size?: number }) {
  return (
    <g className={`idle npc ${motion}`}>
      <svg x={x - size / 2} y={y - size} width={size} height={size} viewBox="0 0 200 200" overflow="visible">
        <Mascot look={look} />
      </svg>
    </g>
  );
}

/** 김(머신 스팀 · 우유 스팀) */
function Steam({ x, y }: { x: number; y: number }) {
  return (
    <g fill="none" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round">
      {[0, 12, 24].map((d, i) => (
        <path key={d} d={`M${x + d} ${y}c-8 -10 8 -16 0 -28`} opacity={0}>
          <animate attributeName="opacity" values="0;0.9;0" dur="1.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 6;0 -10" dur="1.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
        </path>
      ))}
    </g>
  );
}

/** 위에서 아래로 흐르는 줄기(샷 · 물 · 우유 · 주스) */
function Stream({ x, y0, y1, color, w = 2.4, dash = false }: { x: number; y0: number; y1: number; color: string; w?: number; dash?: boolean }) {
  return (
    <path d={`M${x} ${y0}V${y1}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? "2 5" : "6 3"}>
      <animate attributeName="stroke-dashoffset" values="18;0" dur="0.5s" repeatCount="indefinite" />
    </path>
  );
}

/** 작업대 위 넓은 잔(라떼아트 · 거품 · 말차): 음료 면 + 하트가 피어남(art) / 거품이 차오름(foam) / 브리틀(top) */
function WorkCup({ x, y, step, color }: { x: number; y: number; step: Step; color: string }) {
  const white = step === "foam" || step === "top";
  return (
    <g>
      <path d={`M${x - 12} ${y - 14}h24c0 10 -5 14 -12 14s-12 -4 -12 -14Z`} fill="var(--porcelain)" stroke="var(--pen)" strokeWidth={2} />
      <ellipse cx={x} cy={y - 14} rx={12} ry={3.4} fill={white ? "var(--foam)" : color} stroke="var(--pen)" strokeWidth={1.6} />
      {step === "art" && (
        <path d={`M${x} ${y - 11.5}c-6 -2 -5 -6 0 -4c5 -2 6 2 0 4Z`} fill="var(--porcelain)">
          <animateTransform attributeName="transform" type="scale" values="0.2;1" dur="2.6s" fill="freeze" additive="sum" />
        </path>
      )}
      {step === "top" && <Brittle x={x + 2} y={y - 13} s={0.8} />}
      {step === "mix" && (
        <path d={`M${x - 4} ${y - 30}l4 16l4 -16`} fill="none" stroke="var(--rattan-deep)" strokeWidth={2}>
          <animateTransform attributeName="transform" type="rotate" values={`-12 ${x} ${y - 14};12 ${x} ${y - 14};-12 ${x} ${y - 14}`} dur="0.4s" repeatCount="indefinite" />
        </path>
      )}
    </g>
  );
}

/** 우유 피처(기울여 따르는 중이면 tilt) */
function Pitcher({ x, y, tilt = 0 }: { x: number; y: number; tilt?: number }) {
  return <path d={`M${x - 7} ${y - 18}h14l-1 18h-12Z M${x + 7} ${y - 18}l5 -3`} fill="var(--metal-hi)" stroke="var(--pen)" strokeWidth={2} transform={`rotate(${tilt} ${x} ${y})`} />;
}

/** 라이스가 서는 자리(커피 바 왼쪽에서 얼마나): 과정마다 그라인더 132 · 머신 옆 236 · 드리퍼 204 · 주스 150, 다 되면 건네는 자리 92 */
const STATION: Record<Step, number> = { grind: 132, shot: 236, water: 236, finish: 236, milk: 236, art: 236, mix: 236, foam: 236, top: 236, bloom: 204, pour: 204, tea: 204, juice: 150 };
export const DES_AT = 30;
export const stepOf = ({ phase, drink, step = 0 }: CafeState): Step | null => (phase === "brewing" && drink ? drink.steps[step]?.[0] ?? null : null);
/** 이 음료를 만드는 사람: 호뜨 = 라이스, 나머지 = 데스 */
const maker = (c: CafeState) => (c.drink?.id === "hoatte" ? "rice" : "des");
const busy = (c: CafeState) => c.phase === "brewing" || c.phase === "ready";
/** 만드는 사람이 서는 자리: 과정마다 STATION, 다 되면 건네는 자리 92 */
const workAt = (c: CafeState) => {
  const s = stepOf(c);
  return s ? STATION[s] : 92;
};
const RICE_IDLE = 330;
export const desAt = (c: CafeState) => (busy(c) && maker(c) === "des" ? workAt(c) : DES_AT);
export const riceAt = (c: CafeState) => (busy(c) && maker(c) === "rice" ? workAt(c) : RICE_IDLE);
/** 머리 옆 표시가 따라갈 사람: 만들고 · 건네는 동안은 만드는 사람, 아니면 주문받는 데스 */
export const crewMark = (c: CafeState) => {
  if (!busy(c)) return { at: DES_AT, name: "데스", note: undefined };
  const s = stepOf(c);
  return maker(c) === "rice" ? { at: riceAt(c), name: "라이스", note: s ? STEP_LABEL[s] : undefined } : { at: desAt(c), name: "데스", note: s ? STEP_LABEL[s] : undefined };
};

/** 커피 바 뒤 두 사람(카운터 앞판보다 먼저 그림 → 허리 아래는 카운터에 가려짐). x = 바 왼쪽, base = 바 아랫변 */
export function Crew({ x, base }: { x: number; base: number }) {
  const cafe = useContext(CafeCtx);
  const { phase, drink } = cafe;
  const s = stepOf(cafe);
  const work = s === "bloom" || s === "pour" || s === "tea" ? "kettle" : phase === "ready" && drink ? drink.cup : null;
  const motion = s ? "idle-think" : phase === "ready" ? "idle-hop" : "idle-wait";
  const who = busy(cafe) ? maker(cafe) : null;
  const move = { transition: "transform 0.7s ease-in-out", "--drink": drink?.color };
  return (
    <g>
      <g style={{ ...move, transform: `translate(${x + desAt(cafe)}px, 0px)` } as CSSProperties}>
        <Npc x={0} y={base - 34} look={{ ...DES, hold: who === "des" ? work : null }} motion={who === "des" ? motion : "idle-wait"} />
      </g>
      <g style={{ ...move, transform: `translate(${x + riceAt(cafe)}px, 0px)` } as CSSProperties}>
        <Npc x={0} y={base - 34} look={{ ...RICE, hold: who === "rice" ? work : null }} motion={who === "rice" ? motion : "idle-wait"} />
      </g>
    </g>
  );
}

/** 지금 과정의 모습(카운터 · 머신 위에 그림): 원두 가루 · 샷 줄기 · 물 · 우유 스팀 · 라떼아트 · 드립 · 주스 */
export function CrewFx({ x, base }: { x: number; base: number }) {
  const cafe = useContext(CafeCtx);
  const s = stepOf(cafe);
  if (!s || !cafe.drink) return null;
  const color = cafe.drink.color;
  const top = base - 56;
  return (
    <g key={s} className="fx-rise">
      {s === "grind" && [0, 1, 2].map((i) => <circle key={i} cx={x + 130 + i * 4} cy={top - 8} r={1.8} fill="var(--espresso)"><animate attributeName="cy" values={`${top - 14};${top - 2}`} dur="0.5s" begin={`${i * 0.15}s`} repeatCount="indefinite" /></circle>)}
      {(s === "shot" || s === "water" || s === "finish") && (
        <>
          <Stream x={x + 277} y0={base - 76} y1={base - 68} color={s === "water" ? "var(--sky)" : "var(--espresso)"} w={2} />
          <Stream x={x + 283} y0={base - 76} y1={base - 68} color={s === "water" ? "var(--sky)" : "var(--espresso)"} w={2} />
          <path d={`M${x + 272} ${base - 68}h16l-2 8h-12Z`} fill="var(--porcelain)" stroke="var(--pen)" strokeWidth={1.6} />
        </>
      )}
      {s === "milk" && (
        <>
          <Pitcher x={x + 352} y={base - 62} />
          <Steam x={x + 344} y={base - 84} />
        </>
      )}
      {(s === "art" || s === "foam" || s === "top" || s === "mix") && (
        <>
          <WorkCup x={x + 200} y={top} step={s} color={color} />
          {(s === "art" || s === "foam") && (
            <>
              <Stream x={x + 202} y0={top - 30} y1={top - 16} color="var(--porcelain)" w={3} />
              <Pitcher x={x + 212} y={top - 28} tilt={-50} />
            </>
          )}
        </>
      )}
      {(s === "bloom" || s === "pour" || s === "tea") && (
        <>
          <Stream x={x + 203} y0={base - 104} y1={base - 86} color="var(--sky-deep)" w={2} dash={s === "bloom"} />
          <Stream x={x + 203} y0={base - 68} y1={base - 60} color={color} w={1.6} dash />
          {s !== "tea" && <ellipse cx={x + 203} cy={base - 87} rx={9} ry={2.2} fill="var(--espresso)" opacity={s === "bloom" ? 0.9 : 0.6} />}
        </>
      )}
      {s === "juice" && (
        <>
          <Pitcher x={x + 160} y={top - 26} tilt={-50} />
          <Stream x={x + 150} y0={top - 26} y1={top - 14} color="var(--tangerine)" w={3} />
          <path d={`M${x + 142} ${top - 16}h16l-2 16h-12Z`} fill="var(--sky)" fillOpacity={0.5} stroke="var(--pen)" strokeWidth={1.6} />
        </>
      )}
    </g>
  );
}

/** 보나스(원두 진열장 옆에 서서 손님을 기다림) */
export function Bonas({ x, base }: { x: number; base: number }) {
  return <Npc x={x} y={base} look={BONAS} motion="idle-wait" size={80} />;
}

/** 로스터(유리 로스팅실 안): 드럼 계기판 ↔ 냉각판을 천천히 오감(roaster-walk) */
export function RoasterNpc({ x, base }: { x: number; base: number }) {
  return (
    <g className="roaster-walk">
      <Npc x={x} y={base} look={ROASTER} motion="idle-think" size={80} />
    </g>
  );
}
