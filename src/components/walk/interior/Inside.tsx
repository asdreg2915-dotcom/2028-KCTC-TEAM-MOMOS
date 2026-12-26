"use client";

import { type ReactNode, useState } from "react";
import Icon from "@/components/Icon";
import { findItem } from "@/lib/duelOps";
import type { placeItems } from "@/lib/lost";
import type { Look } from "@/lib/shelf/look.ts";
import { BEANS } from "@/lib/walk/beans";
import { BAR, BAR_ZONE, DOOR, ROASTERY, ROASTERY_TOWN, ROOM_H, SHELF, SHELF_ZONE, TABLES } from "@/lib/walk/interior";
import TownStage2D from "../town/TownStage2D";
import { ItemGet, TableCup } from "../WalkFx";
import { NpcMark, Portal } from "../WalkHud";
import BeanPack from "./BeanPack";
import BeanShelf from "./BeanShelf";
import { CafeCtx } from "./cafe";
import { LOST_NEAR, LostFound, LostHint, LostItem } from "./Lost";
import NpcTalk from "./NpcTalk";
import { crewMark } from "./Staff";
import type { useCafe } from "./useCafe";

const EXIT_DOOR = { box: [DOOR[0], ROOM_H - 170, DOOR[1], ROOM_H] as [number, number, number, number], near: 40 };
const ZONES = [EXIT_DOOR, BAR_ZONE, SHELF_ZONE, ...TABLES.map((t) => t.zone)];

interface Props {
  cafe: ReturnType<typeof useCafe>;
  look: Look;
  run: boolean;
  /** 앉은 탁자 (매장 잔은 탁자에 놓고 마심) */
  seat: number | null;
  setSeat: (i: number | null) => void;
  /** 위 메뉴가 열려 있으면 문 이름표를 숨김 */
  busy: boolean;
  onHero: (x: number, y: number) => void;
  onMeters: (m: number) => void;
  onExit: () => void;
  ring: ReactNode;
  /** 빼앗긴 소품 (lib/lost) 과 그 주인 */
  lost: ReturnType<typeof placeItems>;
  meId: string | null;
  children?: ReactNode;
}

/** 모모스 영도 로스터리 안: 커피 바 주문 · 원두 진열장 · 탁자에 앉기 · 빼앗긴 소품 찾기 */
export default function Inside({ cafe: { cafe, held, served, order, take }, look, run, seat, setSeat, busy, onHero, onMeters, onExit, ring, lost, meId, children }: Props) {
  /** 가까운 곳 번호: ZONES 순서, 그 뒤는 소품 */
  const [at, setAt] = useState(-1);
  const [shelf, setShelf] = useState(false);
  const [menu, setMenu] = useState(false);
  const [got, setGot] = useState<{ item: string; left: number; n: number } | null>(null);
  // 소품을 먼저 본다(탁자 · 진열장 앞에 떨어져 있어도 집을 수 있게). 번호는 자리(at)로 되찾음
  const zones = [...lost.map((l) => ({ box: [l.at[0], l.at[1], l.at[0], l.at[1]] as [number, number, number, number], near: LOST_NEAR })), ...ZONES];
  const near = at - lost.length;
  const [atBar, atShelf, atTable] = [near === 1, near === 2, near >= 3 ? near - 3 : -1];
  const mark = crewMark(cafe);
  const pick = (item: string) => {
    if (!meId) return;
    navigator.vibrate?.([20, 40, 20]);
    findItem(meId, item);
    setGot({ item, left: lost.length - 1, n: (got?.n ?? 0) + 1 });
  };

  return (
    <CafeCtx.Provider value={cafe}>
      <TownStage2D
        town={ROASTERY_TOWN}
        look={look}
        run={run}
        interior={ROASTERY}
        zoom={0.85}
        door={zones}
        face={served}
        onHero={onHero}
        onNear={(n, i) => setAt(n ? i : -1)}
        onMeters={onMeters}
        seat={seat != null ? TABLES[seat].seat : null}
        onStand={() => setSeat(null)}
        focus={atBar && (cafe.phase === "brewing" || cafe.phase === "ready") ? [BAR.x + mark.at, BAR.y + BAR.h - 60] : null}
        pins={
          <>
            <Portal x={(DOOR[0] + DOOR[1]) / 2} y={ROOM_H - 70} near={near === 0 && !busy} label="밖으로 나가기" dir="down" onTap={onExit} />
            <NpcMark x={BAR.x + mark.at + 42} y={BAR.y + BAR.h - 104} tagY={BAR.y + BAR.h - 50} name={mark.name} note={mark.note} icon={<Icon name="cup" className="size-5" />} near={atBar} label={cafe.phase === "ready" ? "음료 받기" : held ? "한 잔 더 주문하기" : "주문하기"} state={cafe.phase === "brewing" ? "wait" : cafe.phase === "ready" ? "ready" : "talk"} onTap={cafe.phase === "ready" ? () => atBar && take() : menu ? undefined : () => setMenu(true)} />
            {seat != null && held && !held.togo && <TableCup x={TABLES[seat].cup[0] + 46} y={TABLES[seat].cup[1]} cup={held.cup} left={held.left} />}
            <NpcMark x={SHELF.x - 36} y={SHELF.y + SHELF.h - 66} tagY={SHELF.y + SHELF.h + 14} name="보나스" icon={<BeanPack pack={BEANS[0].pack} className="w-5" />} near={atShelf} label="원두 둘러보기" onTap={shelf ? undefined : () => setShelf(true)} />
            {lost.map((l, i) => (
              <LostItem key={l.item} item={l.item} at={l.at} near={i === at} onTake={() => pick(l.item)} />
            ))}
            {ring}
          </>
        }
      >
        {children}
        {!busy && <LostHint left={lost} inside />}
        {got && <LostFound key={got.n} item={got.item} left={got.left} onClose={() => setGot(null)} />}
        {served > 0 && held && <ItemGet key={served} drink={held} />}
        {menu && <NpcTalk again={!!held} onPick={order} onClose={() => setMenu(false)} />}
        {shelf && <BeanShelf onClose={() => setShelf(false)} />}
        {(atTable >= 0 || seat != null) && !menu && !shelf && (
          <button type="button" className="absolute bottom-3 left-1/2 min-h-11 -translate-x-1/2 rounded-full bg-surface/90 px-5 text-body font-bold whitespace-nowrap" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => (e.stopPropagation(), setSeat(seat != null ? null : atTable))}>
            {seat != null ? "일어나기" : held && !held.togo && held.left > 0 ? "자리에 앉아 마시기" : "자리에 앉기"}
          </button>
        )}
      </TownStage2D>
    </CafeCtx.Provider>
  );
}
