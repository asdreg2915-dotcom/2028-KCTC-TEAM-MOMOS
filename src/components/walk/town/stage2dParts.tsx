import Icon from "@/components/Icon";
import type { ReactNode, RefObject } from "react";
import Mascot from "@/components/shelf/Mascot";
import RideArt from "./Ride";
import type { Look } from "@/lib/shelf/look.ts";
import type { Stroll } from "@/lib/walk/stroll";
import { bbox, type Town } from "@/lib/walk/town";
import type { Obj, PropKind, Tree } from "@/lib/walk/world";

export type bbox4 = [number, number, number, number];
export type Item = { base: bbox4; i: number; b?: Town["bldgs"][number]; bi?: number; o?: Obj; bench?: true };
/** 2D 새 그림에만 있는 소품 */
const FLAT_ONLY = ["bollard", "table", "crate", "pot", "garden", "fence", "well"];
const TREE_KINDS: Tree["kind"][] = ["round", "round", "cherry", "pine"];

/** 건물 · 나무 · 소품(+ 산책 코스 벤치)을 바닥선(남쪽 끝) 순서로 */
export function items(t: Town, stroll?: Stroll): (Item & { y: number })[] {
  const out: (Item & { y: number })[] = [];
  t.bldgs.forEach((b, bi) => {
    const bb = bbox(b.p);
    out.push({ base: bb, y: bb[3], b, bi, i: out.length });
  });
  for (let k = 0; k < t.trees.length; k += 2) {
    const x = t.trees[k];
    const y = t.trees[k + 1];
    out.push({ base: [x - 34, y - 110, x + 34, y], y, o: { t: "tree", x, y, kind: TREE_KINDS[(x * 3 + y) % 4] }, i: out.length });
  }
  for (const p of t.props) if (!FLAT_ONLY.includes(p.k)) out.push({ base: [p.x - 100, p.y - 140, p.x + 100, p.y + 20], y: p.y, o: { t: "prop", x: p.x, y: p.y, kind: p.k as PropKind }, i: out.length });
  if (stroll) {
    const { x, y } = stroll.bench;
    out.push({ base: [x - 50, y - 50, x + 50, y + 4], y, bench: true, i: out.length });
  }
  return out.sort((a, z) => a.y - z.y);
}

/** 캐릭터(발 = 위치 기준점) — 진하게 한 번, 건물 뒤로 가도 보이게 흐린 그림자로 맨 위에 한 번 더(ghost) */
type Vehicle = { kind: "bike" | "board"; face: number; spin: boolean } | null;
/** raise = 벤치에 앉으면 몸을 이만큼 들어 앉는 판 위에(그림 단위, 음수 = 위) */
export function Hero({ at, look, back, lean, motion, ghost, vehicle, raise = 0 }: { at: RefObject<HTMLDivElement | null>; look: Look; back: boolean; lean: number; motion: string; ghost?: boolean; vehicle?: Vehicle; raise?: number }) {
  // 탈것 위에선 몸을 조금 들어 올림(안장 · 발판 위), 기울기 없이 살짝 흔들림만
  const lift = vehicle ? (vehicle.kind === "bike" ? -12 : -6) : raise;
  const mo = vehicle ? (vehicle.spin ? "ride-roll" : "idle-wait") : motion;
  if (ghost)
    return (
      <div ref={at} className="absolute top-0 left-0 w-20 opacity-35 will-change-transform" aria-hidden>
        {vehicle && <RideArt {...vehicle} />}
        <div className={`idle ${mo}`} style={{ transform: `translateY(${lift}px) rotate(${vehicle ? 0 : lean}deg)` }}>
          <Mascot look={look} back={back} className="size-20" />
        </div>
      </div>
    );
  return (
    <div ref={at} className="absolute top-0 left-0 w-20 will-change-transform">
      {/* 발 바로 밑 작은 타원 그림자(발 = 위치 기준점, 그림 아래 5%) */}
      <div className={`idle-shadow ${motion} absolute top-18 left-5 h-2 w-10 rounded-full bg-text/20`} />
      {vehicle && <RideArt {...vehicle} />}
      <div className="relative z-10 transition-transform duration-300 ease-out" style={{ transform: `translateY(${lift}px) rotate(${vehicle ? 0 : lean}deg)` }}>
        <div className={`idle ${mo}`}>
          <Mascot look={look} back={back} className="size-20" />
        </div>
      </div>
    </div>
  );
}

/** 역(실제 철도 자료에 있는 역만): 선로 위 작은 동그라미 표시 + 이름 */
export function Station({ x, y, name }: { x: number; y: number; name: string }) {
  const w = name.length * 20 + 30;
  return (
    <g>
      <circle cx={x} cy={y} r={14} fill="var(--porcelain)" stroke="var(--navy)" strokeWidth={5} />
      <rect x={x - w / 2} y={y + 20} width={w} height={34} rx={17} fill="var(--navy)" />
      <text x={x} y={y + 43} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--porcelain)">
        {name}
      </text>
    </g>
  );
}

/** 지도 위 둥근 버튼(누름이 지도 끌기 · 탭 걷기로 새지 않게) */
export function MapButton({ className, label, pressed, onTap, children }: { className: string; label?: string; pressed?: boolean; onTap: () => void; children: ReactNode }) {
  return (
    <button type="button" className={`absolute flex h-11 items-center justify-center rounded-full ${className}`} aria-label={label} aria-pressed={pressed} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => (e.stopPropagation(), onTap())}>
      {children}
    </button>
  );
}

/** 캐릭터가 있는 칸(chunk) 둘레 물건만 */
export function around<T extends Item>(all: T[], chunk: number[], size: number) {
  const [vw, vh] = [1600, 1900];
  const cx = (chunk[0] + 0.5) * size;
  const cy = (chunk[1] + 0.5) * size;
  return all.filter((it) => it.base[2] > cx - vw && it.base[0] < cx + vw && it.base[3] > cy - vh && it.base[1] < cy + vh);
}

/** 오른쪽 아래 확대 · 축소 단추 둘(지도 배율에 f 를 곱함) */
export function ZoomPair({ onZoom }: { onZoom: (f: number) => void }) {
  return (
    <>
      <MapButton className="right-3 bottom-28 w-11 bg-surface/80 text-sub" label="확대" onTap={() => onZoom(1.4)}>
        <Icon name="plus" className="size-5" />
      </MapButton>
      <MapButton className="right-3 bottom-16 w-11 bg-surface/80 text-sub" label="축소" onTap={() => onZoom(1 / 1.4)}>
        <Icon name="minus" className="size-5" />
      </MapButton>
    </>
  );
}
