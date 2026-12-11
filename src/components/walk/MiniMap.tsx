import { memo, type RefObject } from "react";
import { solid, type World } from "@/lib/walk/world";

/**
 * 오른쪽 아래 작은 전체 지도(게임 미니맵처럼): 바닥 면 · 건물 자리 + 내 위치 점.
 * 점은 매 프레임 WorldStage 가 dot ref 로 옮긴다
 */
export default memo(function MiniMap({ world, dot }: { world: World; dot: RefObject<SVGCircleElement | null> }) {
  const r = Math.max(world.w, world.h) / 40;
  return (
    <div className={`pointer-events-none absolute right-3 bottom-3 ${world.h > world.w * 1.5 ? "w-14" : "w-24"} overflow-hidden rounded-mark border-2 border-surface bg-surface`} aria-hidden>
      <svg viewBox={`0 0 ${world.w} ${world.h}`} className="block w-full">
        <rect width={world.w} height={world.h} fill={world.base} />
        {world.areas.map((a, i) => (
          <rect key={i} x={a.x} y={a.y} width={a.w} height={a.h} fill={a.fill} />
        ))}
        {world.objs.map((o, i) => {
          const s = o.t === "bldg" ? solid(o) : null;
          return s ? <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill={o.t === "bldg" ? o.roof : undefined} /> : null;
        })}
        <circle ref={dot} cx={world.start.x} cy={world.start.y} r={r} fill="var(--alt)" stroke="var(--porcelain)" strokeWidth={r / 3} />
      </svg>
    </div>
  );
});
