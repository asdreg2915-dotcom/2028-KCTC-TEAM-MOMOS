"use client";

import { type CSSProperties, useContext } from "react";
import Mascot from "@/components/shelf/Mascot";
import type { Look } from "@/lib/shelf/look.ts";
import { CafeCtx } from "./cafe";

/**
 * 로스터리 NPC: 플레이어와 같은 원두 캐릭터, 아이보리 모자 + 아이보리 유니폼.
 * 바리스타 = 커피 바 뒤에서 주문(CafeCtx)대로 자리를 옮겨 추출하고 잔을 내밂, 로스터 = 유리 로스팅실에서 드럼 ↔ 냉각판을 오가며 생산.
 */
const STAFF: Look = { body: "light", hat: "cap-ivory", hair: null, glasses: null, neck: null, outfit: "uniform-ivory", hold: null };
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

/** 말풍선(꼬리는 아래 가운데) */
export function Bubble({ x, y, text }: { x: number; y: number; text: string }) {
  const w = text.length * 15 + 28;
  return (
    <g className="fx-rise">
      <rect x={x - w / 2} y={y - 34} width={w} height={30} rx={15} fill="var(--porcelain)" stroke="var(--pen)" strokeWidth={2} />
      <path d={`M${x - 7} ${y - 5}l7 9l7 -9`} fill="var(--porcelain)" stroke="var(--pen)" strokeWidth={2} strokeLinejoin="round" />
      <path d={`M${x - 6} ${y - 6}h12`} stroke="var(--porcelain)" strokeWidth={3} />
      <text x={x} y={y - 14} textAnchor="middle" fontSize={15} fontWeight={800} fill="var(--pen)">
        {text}
      </text>
    </g>
  );
}

/** 에스프레소 머신 위 김 */
function Steam({ x, y }: { x: number; y: number }) {
  return (
    <g fill="none" stroke="var(--porcelain)" strokeWidth={4} strokeLinecap="round">
      {[0, 14, 28].map((d, i) => (
        <path key={d} d={`M${x + d} ${y}c-8 -10 8 -16 0 -28`} opacity={0}>
          <animate attributeName="opacity" values="0;0.9;0" dur="1.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 6;0 -10" dur="1.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
        </path>
      ))}
    </g>
  );
}

/** 바리스타(커피 바 그림 안, 카운터 앞판보다 먼저 그림 → 허리 아래는 카운터에 가려짐). x = 바 왼쪽, base = 바 아랫변 */
export function Barista({ x, base }: { x: number; base: number }) {
  const { phase, drink } = useContext(CafeCtx);
  const brewing = phase === "brewing" && drink;
  const at = brewing ? (drink.how === "machine" ? 236 : drink.how === "pour" ? 204 : 150) : phase === "ready" ? 60 : 90;
  const hold = brewing && drink.how === "pour" ? "kettle" : phase === "ready" && drink ? drink.cup : null;
  const motion = brewing ? "idle-think" : phase === "ready" ? "idle-hop" : "idle-wait";
  const text = brewing ? `${drink.name} 만드는 중` : phase === "ready" && drink ? `${drink.name} 나왔어요!` : phase === "served" ? "맛있게 드세요!" : "";
  return (
    <g>
      <g style={{ transform: `translate(${x + at}px, 0px)`, transition: "transform 0.7s ease-in-out", "--drink": drink?.color } as CSSProperties}>
        <Npc x={0} y={base - 60} look={{ ...STAFF, hold }} motion={motion} />
        {text && <Bubble key={text} x={0} y={base - 150} text={text} />}
      </g>
      {brewing && drink.how === "machine" && <Steam x={x + 290} y={base - 116} />}
    </g>
  );
}

/** 로스터(유리 로스팅실 안): 드럼 계기판 ↔ 냉각판을 천천히 오감(roaster-walk) */
export function RoasterNpc({ x, base }: { x: number; base: number }) {
  return (
    <g className="roaster-walk">
      <Npc x={x} y={base} look={ROASTER} motion="idle-think" size={80} />
    </g>
  );
}
