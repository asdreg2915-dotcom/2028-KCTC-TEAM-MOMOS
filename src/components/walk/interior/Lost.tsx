"use client";

import Link from "next/link";
import ItemArt from "@/components/shelf/ItemArt";
import { itemName, type placeItems } from "@/lib/lost";

const stop = { onPointerDown: (e: React.PointerEvent) => e.stopPropagation() };
/** 이만큼 가까이 가야 무엇인지 보이고 집을 수 있음 */
export const LOST_NEAR = 56;

/** 숨은 소품 하나: 멀면 바닥에서 반짝이기만, 가까이 가면 소품과 '되찾기' (지도 좌표) */
export function LostItem({ item, at: [x, y], near, onTake }: { item: string; at: [number, number]; near: boolean; onTake: () => void }) {
  return (
    <div className="absolute size-0" style={{ left: x, top: y }}>
      <span className="portal-glow absolute -top-3 -left-7 block h-6 w-14 rounded-full bg-[var(--butter)] opacity-50" aria-hidden />
      {near ? (
        <span className="absolute size-0" style={{ scale: "var(--ls, 1)" }}>
          <button type="button" className="fx-rise pointer-events-auto absolute -bottom-2 left-0 flex -translate-x-1/2 flex-col items-center gap-1" aria-label={`${itemName(item)} 되찾기`} {...stop} onClick={(e) => (e.stopPropagation(), onTake())}>
            <span className="flex size-16 items-center justify-center rounded-full border-2 border-text bg-surface">
              <ItemArt item={item} className="size-12" />
            </span>
            <span className="flex h-11 items-center rounded-full bg-text/80 px-4 text-cap font-bold whitespace-nowrap text-surface">{itemName(item)} 되찾기</span>
          </button>
        </span>
      ) : (
        <span className="item-spark absolute -top-7 left-0 -translate-x-1/2 text-title text-alt" aria-hidden>
          ✦
        </span>
      )}
    </div>
  );
}

/** 위쪽 안내: 빼앗긴 소품 몇 개가 남았나 (장소 알약 줄 아래) */
export function LostHint({ left, inside }: { left: ReturnType<typeof placeItems>; inside: boolean }) {
  if (!left.length) return null;
  return (
    <p className="pointer-events-none absolute top-16 left-3 rounded-full bg-text/80 px-4 py-2 text-cap font-bold whitespace-nowrap text-surface" role="status">
      {inside ? `✦ 빼앗긴 소품 ${left.length}개가 숨어 있어요` : `✦ 빼앗긴 소품 ${left.length}개 · 로스터리 안으로`}
    </p>
  );
}

/** 하나 찾았을 때 · 다 찾았을 때 */
export function LostFound({ item, left, onClose }: { item: string; left: number; onClose: () => void }) {
  if (left)
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-20 flex justify-center" role="status">
        <div className="item-get flex items-center gap-3 rounded-full border-2 border-text bg-surface py-2 pr-5 pl-2">
          <ItemArt item={item} className="size-10" />
          <span>
            <span className="block text-cap font-bold text-alt">되찾았어요</span>
            <span className="block text-body font-bold whitespace-nowrap">{itemName(item)}</span>
          </span>
        </div>
      </div>
    );
  return (
    <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-3 rounded-card bg-surface p-4 text-center" role="dialog" aria-label="모두 되찾음" {...stop} onClick={(e) => e.stopPropagation()}>
      <ItemArt item={item} className="fx-pop size-16" />
      <p className="text-lead font-bold">빼앗긴 소품을 모두 되찾았어요!</p>
      <p className="text-body text-sub">다시 캐릭터를 꾸밀 수 있어요.</p>
      <div className="grid w-full grid-cols-2 gap-2">
        <button type="button" onClick={onClose} className="min-h-12 rounded-full bg-raised text-body font-bold">
          더 둘러보기
        </button>
        <Link href="/shelf/dress" className="flex min-h-12 items-center justify-center rounded-full bg-accent text-body font-bold text-on-accent">
          꾸미러 가기
        </Link>
      </div>
    </div>
  );
}
